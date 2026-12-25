from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr

from database import get_db_connection
from security import hash_password, verify_password

from dotenv import load_dotenv
from email.message import EmailMessage
from datetime import datetime, timedelta, timezone

import jwt
import os
import smtplib
import secrets
import hashlib


load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "iplx11_secret_key_change_later")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

router = APIRouter()
security = HTTPBearer()


# =================================
# OTP SETTINGS
# =================================

OTP_EXPIRY_MINUTES = 5
MAX_OTP_ATTEMPTS = 5
OTP_RESEND_COOLDOWN = 60


# =================================
# OTP GENERATION
# =================================

def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def generate_reset_token():
    return secrets.token_urlsafe(32)


# =================================
# REGISTRATION OTP TABLE
# =================================

def create_registration_otp_table():

    db = get_db_connection()
    cursor = db.cursor()

    try:

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS registration_otps (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                username VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                otp_hash VARCHAR(255) NOT NULL,
                expires_at DATETIME NOT NULL,
                attempts INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        db.commit()

    finally:
        cursor.close()
        db.close()


# =================================
# SEND OTP EMAIL
# =================================

def send_otp_email(receiver_email, otp, purpose="password_reset"):

    sender_email = os.getenv("MAIL_USERNAME")
    sender_password = os.getenv("MAIL_PASSWORD")

    if not sender_email or not sender_password:
        raise Exception("Gmail credentials are missing in .env file")

    message = EmailMessage()

    if purpose == "registration":

        message["Subject"] = "IPLX11 - Email Verification OTP"

        email_content = f"""
Hello,

Welcome to IPLX11!

Your email verification OTP is: {otp}

This OTP is valid for 5 minutes.

You have a maximum of 5 attempts.

Please do not share this OTP with anyone.

Thank you,
IPLX11 Team
"""

    else:

        message["Subject"] = "IPLX11 - Password Reset OTP"

        email_content = f"""
Hello,

Your IPLX11 password reset OTP is: {otp}

This OTP is valid for 5 minutes.

You have a maximum of 5 attempts.

Please do not share this OTP with anyone.

Thank you,
IPLX11 Team
"""

    message["From"] = sender_email
    message["To"] = receiver_email

    message.set_content(email_content)

    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(sender_email, sender_password)
        server.send_message(message)


# =================================
# REQUEST MODELS
# =================================

class RegisterRequest(BaseModel):
    name: str
    username: str
    email: EmailStr
    password: str


class RegistrationVerifyRequest(BaseModel):
    email: EmailStr
    otp: str


class LoginRequest(BaseModel):
    username: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    reset_token: str
    password: str


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
    confirm_password: str


class AdminHandoffRequest(BaseModel):
    code: str


# =================================
# REGISTER - OTP REQUIRED
# =================================

@router.post("/register")
def register(user: RegisterRequest):

    raise HTTPException(
        status_code=400,
        detail="Email verification required. Please use /register/send-otp."
    )


# =================================
# REGISTER - SEND OTP
# =================================

@router.post("/register/send-otp")
def send_registration_otp(user: RegisterRequest):

    if len(user.password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 6 characters."
        )

    if not user.name.strip() or not user.username.strip():
        raise HTTPException(
            status_code=400,
            detail="Name and username are required."
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        create_registration_otp_table()

        cursor.execute(
            """
            SELECT id FROM users
            WHERE username = %s OR email = %s
            """,
            (user.username.strip(), user.email)
        )

        if cursor.fetchone():

            raise HTTPException(
                status_code=409,
                detail="Username or Email already registered."
            )

        cursor.execute(
            """
            SELECT
                TIMESTAMPDIFF(SECOND, created_at, NOW()) AS elapsed_seconds
            FROM registration_otps
            WHERE email = %s
            """,
            (user.email,)
        )

        previous_otp = cursor.fetchone()

        if previous_otp:

            elapsed = previous_otp["elapsed_seconds"]

            if elapsed < OTP_RESEND_COOLDOWN:

                remaining = OTP_RESEND_COOLDOWN - elapsed

                raise HTTPException(
                    status_code=429,
                    detail=f"Please wait {remaining} seconds before requesting another OTP."
                )

        otp = generate_otp()
        otp_hashed = hash_password(otp)
        password_hashed = hash_password(user.password)

        cursor.execute(
            "DELETE FROM registration_otps WHERE email = %s",
            (user.email,)
        )

        cursor.execute(
            """
            INSERT INTO registration_otps
            (
                name,
                username,
                email,
                password_hash,
                otp_hash,
                expires_at,
                attempts
            )
            VALUES (
                %s,
                %s,
                %s,
                %s,
                %s,
                DATE_ADD(NOW(), INTERVAL 5 MINUTE),
                0
            )
            """,
            (
                user.name.strip(),
                user.username.strip(),
                user.email,
                password_hashed,
                otp_hashed
            )
        )

        db.commit()

        try:

            send_otp_email(
                user.email,
                otp,
                purpose="registration"
            )

        except Exception as error:

            cursor.execute(
                "DELETE FROM registration_otps WHERE email = %s",
                (user.email,)
            )

            db.commit()

            print("Registration Email Error:", error)

            raise HTTPException(
                status_code=500,
                detail="Unable to send verification OTP email."
            )

        return {
            "message": "Registration OTP sent successfully. Please check your email."
        }

    finally:
        cursor.close()
        db.close()


# =================================
# REGISTER - VERIFY OTP & CREATE ACCOUNT
# =================================

@router.post("/register/verify-otp")
def verify_registration_otp(user: RegistrationVerifyRequest):

    create_registration_otp_table()

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT *,
                   expires_at > NOW() AS is_valid
            FROM registration_otps
            WHERE email = %s
            """,
            (user.email,)
        )

        otp_record = cursor.fetchone()

        if not otp_record:

            raise HTTPException(
                status_code=400,
                detail="Registration OTP not found. Please request a new OTP."
            )

        if not otp_record["is_valid"]:

            cursor.execute(
                "DELETE FROM registration_otps WHERE email = %s",
                (user.email,)
            )

            db.commit()

            raise HTTPException(
                status_code=400,
                detail="OTP expired. Please register again."
            )

        if otp_record["attempts"] >= MAX_OTP_ATTEMPTS:

            raise HTTPException(
                status_code=429,
                detail="Maximum OTP attempts reached. Please request a new OTP."
            )

        if not verify_password(user.otp, otp_record["otp_hash"]):

            cursor.execute(
                """
                UPDATE registration_otps
                SET attempts = attempts + 1
                WHERE id = %s
                """,
                (otp_record["id"],)
            )

            db.commit()

            remaining = MAX_OTP_ATTEMPTS - otp_record["attempts"] - 1

            raise HTTPException(
                status_code=400,
                detail=f"Invalid OTP. {remaining} attempts remaining."
            )

        cursor.execute(
            """
            SELECT id FROM users
            WHERE username = %s OR email = %s
            """,
            (
                otp_record["username"],
                otp_record["email"]
            )
        )

        if cursor.fetchone():

            cursor.execute(
                "DELETE FROM registration_otps WHERE email = %s",
                (user.email,)
            )

            db.commit()

            raise HTTPException(
                status_code=409,
                detail="Username or Email already registered."
            )

        cursor.execute(
            """
            INSERT INTO users
            (name, username, email, password, role)
            VALUES (%s, %s, %s, %s, 'user')
            """,
            (
                otp_record["name"],
                otp_record["username"],
                otp_record["email"],
                otp_record["password_hash"]
            )
        )

        cursor.execute(
            "DELETE FROM registration_otps WHERE email = %s",
            (user.email,)
        )

        db.commit()

        return {
            "message": "Email verified and Registration Successful!"
        }

    finally:
        cursor.close()
        db.close()


# =================================
# LOGIN API - USER + ADMIN
# =================================

@router.post("/login")
def login(user: LoginRequest):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT * FROM users WHERE username = %s",
            (user.username,)
        )

        existing_user = cursor.fetchone()

        if not existing_user or not verify_password(
            user.password,
            existing_user["password"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid Username or Password"
            )

        role = (existing_user["role"] or "user").lower()

        if role not in ["admin", "user"]:
            raise HTTPException(
                status_code=403,
                detail="Invalid account role"
            )

        expire = datetime.now(timezone.utc) + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

        token = jwt.encode(
            {
                "sub": str(existing_user["id"]),
                "role": role,
                "exp": expire
            },
            SECRET_KEY,
            algorithm=ALGORITHM
        )

        handoff_code = None

        if role == "admin":

            handoff_code = secrets.token_urlsafe(32)

            code_hash = hashlib.sha256(
                handoff_code.encode()
            ).hexdigest()

            cursor.execute(
                """
                INSERT INTO admin_login_handoffs
                (code_hash, user_id, expires_at, used)
                VALUES (
                    %s,
                    %s,
                    DATE_ADD(NOW(), INTERVAL 2 MINUTE),
                    0
                )
                """,
                (code_hash, existing_user["id"])
            )

            db.commit()

        return {
            "message": "Login Successful!",
            "access_token": token if role == "user" else None,
            "token_type": "bearer",
            "handoff_code": handoff_code,
            "user": {
                "id": existing_user["id"],
                "name": existing_user["name"],
                "username": existing_user["username"],
                "email": existing_user["email"],
                "role": role
            }
        }

    finally:
        cursor.close()
        db.close()


# =================================
# ADMIN LOGIN HANDOFF EXCHANGE
# =================================

@router.post("/admin-login-handoff/exchange")
def exchange_admin_handoff(data: AdminHandoffRequest):

    code_hash = hashlib.sha256(
        data.code.encode()
    ).hexdigest()

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        db.start_transaction()

        cursor.execute(
            """
            SELECT
                h.id AS handoff_id,
                h.user_id
            FROM admin_login_handoffs h
            INNER JOIN users u ON u.id = h.user_id
            WHERE h.code_hash = %s
            AND h.used = 0
            AND h.expires_at > NOW()
            AND LOWER(u.role) = 'admin'
            FOR UPDATE
            """,
            (code_hash,)
        )

        handoff = cursor.fetchone()

        if not handoff:

            db.rollback()

            raise HTTPException(
                status_code=401,
                detail="Invalid or expired login session. Please login again."
            )

        cursor.execute(
            """
            UPDATE admin_login_handoffs
            SET used = 1
            WHERE id = %s
            """,
            (handoff["handoff_id"],)
        )

        cursor.execute(
            """
            SELECT id, name, username, email, role
            FROM users
            WHERE id = %s
            AND LOWER(role) = 'admin'
            """,
            (handoff["user_id"],)
        )

        admin = cursor.fetchone()

        if not admin:

            db.rollback()

            raise HTTPException(
                status_code=403,
                detail="Admin access required."
            )

        expire = datetime.now(timezone.utc) + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

        admin_token = jwt.encode(
            {
                "sub": str(admin["id"]),
                "role": "admin",
                "exp": expire
            },
            SECRET_KEY,
            algorithm=ALGORITHM
        )

        db.commit()

        return {
            "message": "Admin authentication successful",
            "access_token": admin_token,
            "token_type": "bearer",
            "user": admin
        }

    except HTTPException:
        raise

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Admin authentication failed"
        )

    finally:
        cursor.close()
        db.close()


# =================================
# FORGOT PASSWORD - SEND OTP
# =================================

@router.post("/forgot-password")
def forgot_password(user: ForgotPasswordRequest):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT id FROM users WHERE email = %s",
            (user.email,)
        )

        existing_user = cursor.fetchone()

        if not existing_user:
            return {
                "message": "If the email is registered, an OTP will be sent."
            }

        cursor.execute(
            """
            SELECT
                TIMESTAMPDIFF(SECOND, created_at, NOW()) AS elapsed_seconds
            FROM password_reset_otps
            WHERE email = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (user.email,)
        )

        previous_otp = cursor.fetchone()

        if previous_otp and previous_otp["elapsed_seconds"] < OTP_RESEND_COOLDOWN:

            remaining = OTP_RESEND_COOLDOWN - previous_otp["elapsed_seconds"]

            raise HTTPException(
                status_code=429,
                detail=f"Please wait {remaining} seconds before requesting another OTP."
            )

        otp = generate_otp()
        otp_hashed = hash_password(otp)

        cursor.execute(
            "DELETE FROM password_reset_otps WHERE email = %s",
            (user.email,)
        )

        cursor.execute(
            """
            INSERT INTO password_reset_otps
            (email, otp_hash, expires_at, attempts, reset_token_hash)
            VALUES (
                %s,
                %s,
                DATE_ADD(NOW(), INTERVAL 5 MINUTE),
                0,
                NULL
            )
            """,
            (user.email, otp_hashed)
        )

        db.commit()

        try:

            send_otp_email(
                user.email,
                otp,
                purpose="password_reset"
            )

        except Exception as error:

            cursor.execute(
                "DELETE FROM password_reset_otps WHERE email = %s",
                (user.email,)
            )

            db.commit()

            print("Email Error:", error)

            raise HTTPException(
                status_code=500,
                detail="Unable to send OTP email"
            )

        return {
            "message": "If the email is registered, an OTP will be sent."
        }

    finally:
        cursor.close()
        db.close()


# =================================
# VERIFY OTP - FORGOT PASSWORD
# =================================

@router.post("/verify-otp")
def verify_otp(user: VerifyOTPRequest):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT *,
                   expires_at > NOW() AS is_valid
            FROM password_reset_otps
            WHERE email = %s
            ORDER BY id DESC
            LIMIT 1
            """,
            (user.email,)
        )

        otp_record = cursor.fetchone()

        if not otp_record:
            raise HTTPException(
                status_code=400,
                detail="OTP not found. Request a new OTP."
            )

        if not otp_record["is_valid"]:
            raise HTTPException(
                status_code=400,
                detail="OTP expired. Request a new OTP."
            )

        if otp_record["verified_at"] is not None:
            raise HTTPException(
                status_code=400,
                detail="OTP already verified. Please reset your password."
            )

        if otp_record["attempts"] >= MAX_OTP_ATTEMPTS:
            raise HTTPException(
                status_code=429,
                detail="Maximum OTP attempts reached. Request a new OTP."
            )

        if not verify_password(user.otp, otp_record["otp_hash"]):

            cursor.execute(
                """
                UPDATE password_reset_otps
                SET attempts = attempts + 1
                WHERE id = %s
                """,
                (otp_record["id"],)
            )

            db.commit()

            remaining = MAX_OTP_ATTEMPTS - otp_record["attempts"] - 1

            raise HTTPException(
                status_code=400,
                detail=f"Invalid OTP. {remaining} attempts remaining."
            )

        reset_token = generate_reset_token()
        reset_token_hash = hash_password(reset_token)

        cursor.execute(
            """
            UPDATE password_reset_otps
            SET verified_at = NOW(),
                reset_token_hash = %s
            WHERE id = %s
            """,
            (reset_token_hash, otp_record["id"])
        )

        db.commit()

        return {
            "message": "OTP verified successfully!",
            "reset_token": reset_token
        }

    finally:
        cursor.close()
        db.close()


# =================================
# RESET PASSWORD
# =================================

@router.post("/reset-password")
def reset_password(user: ResetPasswordRequest):

    if len(user.password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 6 characters"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT *,
                   expires_at > NOW() AS is_valid
            FROM password_reset_otps
            WHERE email = %s
            AND verified_at IS NOT NULL
            ORDER BY id DESC
            LIMIT 1
            """,
            (user.email,)
        )

        verified_otp = cursor.fetchone()

        if not verified_otp:
            raise HTTPException(
                status_code=400,
                detail="Please verify OTP before resetting password"
            )

        if not verified_otp["is_valid"]:
            raise HTTPException(
                status_code=400,
                detail="Reset session expired. Request a new OTP."
            )

        if not verified_otp["reset_token_hash"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid reset session. Verify OTP again."
            )

        if not verify_password(
            user.reset_token,
            verified_otp["reset_token_hash"]
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid reset token"
            )

        hashed_password = hash_password(user.password)

        cursor.execute(
            """
            UPDATE users
            SET password = %s
            WHERE email = %s
            """,
            (hashed_password, user.email)
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        cursor.execute(
            "DELETE FROM password_reset_otps WHERE email = %s",
            (user.email,)
        )

        db.commit()

        return {
            "message": "Password changed successfully!"
        }

    finally:
        cursor.close()
        db.close()


# =================================
# CURRENT USER - JWT VERIFICATION
# =================================

@router.get("/me")
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    try:

        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload["sub"])

    except (jwt.InvalidTokenError, KeyError, ValueError, TypeError):

        raise HTTPException(
            status_code=401,
            detail="Invalid or Expired Token"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT id, name, username, email, role
            FROM users
            WHERE id = %s
            """,
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User Not Found"
            )

        return {
            "user": user
        }

    finally:
        cursor.close()
        db.close()


# =================================
# CHANGE PASSWORD - LOGGED IN USER
# =================================

@router.post("/change-password")
def change_password(
    user: ChangePasswordRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    # Validate new password

    if len(user.new_password) < 6:
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least 6 characters."
        )

    if user.new_password != user.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="New password and confirm password do not match."
        )

    if user.old_password == user.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from old password."
        )

    # Verify JWT

    try:

        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload["sub"])
        role = str(payload.get("role") or "user").lower()

    except (jwt.InvalidTokenError, KeyError, ValueError, TypeError):

        raise HTTPException(
            status_code=401,
            detail="Invalid or Expired Token"
        )

    if role != "user":
        raise HTTPException(
            status_code=403,
            detail="User account access required."
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        # Get existing password

        cursor.execute(
            """
            SELECT id, password
            FROM users
            WHERE id = %s
            AND LOWER(role) = 'user'
            """,
            (user_id,)
        )

        existing_user = cursor.fetchone()

        if not existing_user:
            raise HTTPException(
                status_code=404,
                detail="User account not found."
            )

        # Verify old password

        if not verify_password(
            user.old_password,
            existing_user["password"]
        ):
            raise HTTPException(
                status_code=400,
                detail="Old password is incorrect."
            )

        # Hash new password

        new_hashed_password = hash_password(user.new_password)

        # Update database

        cursor.execute(
            """
            UPDATE users
            SET password = %s
            WHERE id = %s
            """,
            (new_hashed_password, user_id)
        )

        db.commit()

        return {
            "message": "Password changed successfully!"
        }

    finally:
        cursor.close()
        db.close()