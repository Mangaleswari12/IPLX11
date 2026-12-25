import os
import jwt

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

from database import get_db_connection


router = APIRouter()
security = HTTPBearer()

SECRET_KEY = os.getenv("SECRET_KEY", "iplx11_secret_key_change_later")
ALGORITHM = "HS256"


# --------------------------------
# Request Model
# --------------------------------

class SettingsRequest(BaseModel):
    email_notifications: bool
    match_notifications: bool
    user_notifications: bool
    maintenance_mode: bool


# --------------------------------
# Admin Authentication
# --------------------------------

def get_admin_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload["sub"])
        role = payload.get("role")

        if role != "admin":
            raise HTTPException(
                status_code=403,
                detail="Admin access required"
            )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or Expired Token"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id, role, status FROM users WHERE id = %s",
            (user_id,)
        )

        admin = cursor.fetchone()

        if not admin or admin["role"] != "admin":
            raise HTTPException(
                status_code=403,
                detail="Admin account not found"
            )

        if admin["status"] != "Active":
            raise HTTPException(
                status_code=403,
                detail="Admin account is inactive"
            )

        return admin["id"]

    finally:
        cursor.close()
        db.close()


# --------------------------------
# GET ADMIN SETTINGS
# --------------------------------

@router.get("/")
def get_settings(admin_id: int = Depends(get_admin_id)):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            INSERT IGNORE INTO admin_notification_settings
            (admin_id)
            VALUES (%s)
        """, (admin_id,))

        db.commit()

        cursor.execute("""
            SELECT id, name, username, email, role, status
            FROM users
            WHERE id = %s
        """, (admin_id,))

        profile = cursor.fetchone()

        cursor.execute("""
            SELECT email_notifications,
                   match_notifications,
                   user_notifications
            FROM admin_notification_settings
            WHERE admin_id = %s
        """, (admin_id,))

        notifications = cursor.fetchone()

        cursor.execute("""
            SELECT maintenance_mode
            FROM site_settings
            WHERE id = 1
        """)

        site_settings = cursor.fetchone()

        return {
            "profile": profile,
            "notifications": notifications,
            "site_settings": site_settings
        }

    finally:
        cursor.close()
        db.close()


# --------------------------------
# UPDATE ADMIN SETTINGS
# --------------------------------

@router.put("/")
def update_settings(
    settings: SettingsRequest,
    admin_id: int = Depends(get_admin_id)
):

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            INSERT INTO admin_notification_settings
            (
                admin_id,
                email_notifications,
                match_notifications,
                user_notifications
            )
            VALUES (%s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                email_notifications = VALUES(email_notifications),
                match_notifications = VALUES(match_notifications),
                user_notifications = VALUES(user_notifications)
        """, (
            admin_id,
            settings.email_notifications,
            settings.match_notifications,
            settings.user_notifications
        ))

        cursor.execute("""
            UPDATE site_settings
            SET maintenance_mode = %s
            WHERE id = 1
        """, (settings.maintenance_mode,))

        db.commit()

        return {
            "message": "Settings updated successfully"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update settings"
        )

    finally:
        cursor.close()
        db.close()


# --------------------------------
# RESET ADMIN SETTINGS
# --------------------------------

@router.post("/reset")
def reset_settings(admin_id: int = Depends(get_admin_id)):

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            INSERT INTO admin_notification_settings
            (
                admin_id,
                email_notifications,
                match_notifications,
                user_notifications
            )
            VALUES (%s, TRUE, TRUE, TRUE)
            ON DUPLICATE KEY UPDATE
                email_notifications = TRUE,
                match_notifications = TRUE,
                user_notifications = TRUE
        """, (admin_id,))

        cursor.execute("""
            UPDATE site_settings
            SET maintenance_mode = FALSE
            WHERE id = 1
        """)

        db.commit()

        return {
            "message": "Settings reset successfully"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to reset settings"
        )

    finally:
        cursor.close()
        db.close()


# --------------------------------
# PUBLIC MAINTENANCE STATUS
# --------------------------------

@router.get("/maintenance")
def get_maintenance_status():

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT maintenance_mode
            FROM site_settings
            WHERE id = 1
        """)

        result = cursor.fetchone()

        if not result:
            return {"maintenance_mode": False}

        return result

    finally:
        cursor.close()
        db.close()