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
# SEND OTP EMAIL
# =================================

def send_otp_email(receiver_email, otp):

    sender_email = os.getenv("MAIL_USERNAME")
    sender_password = os.getenv("MAIL_PASSWORD")

    if not sender_email or not sender_password:
        raise Exception("Gmail credentials are missing in .env file")

    message = EmailMessage()

    message["Subject"] = "IPLX11 - Password Reset OTP"
    message["From"] = sender_email
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

Your IPLX11 password reset OTP is: {otp}

This OTP is valid for 5 minutes.

You have a maximum of 5 attempts.

Please do not share this OTP with anyone.

Thank you,
IPLX11 Team
"""
    )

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


class AdminHandoffRequest(BaseModel):
    code: str


# =================================
# REGISTER API
# =================================

@router.post("/register")
def register(user: RegisterRequest):

    db = get_db_connection()
    cursor = db.cursor()

    try:

        cursor.execute(
            "SELECT id FROM users WHERE username = %s OR email = %s",
            (user.username, user.email)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="Username or Email already registered"
            )

        hashed_password = hash_password(user.password)

        cursor.execute(
            """
            INSERT INTO users (name, username, email, password, role)
            VALUES (%s, %s, %s, %s, 'user')
            """,
            (user.name, user.username, user.email, hashed_password)
        )

        db.commit()

        return {
            "message": "Registration Successful!"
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

        # ADMIN HANDOFF CODE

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

            # Admin gets token only after handoff exchange.
            # User receives the normal access token.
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

            send_otp_email(user.email, otp)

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
# VERIFY OTP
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

    except Exception:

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