from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from typing import List
from database import get_db_connection
from security import hash_password, verify_password
from dotenv import load_dotenv
from datetime import datetime, timezone
import json
import jwt
import os
from fastapi import UploadFile, File
from pathlib import Path
import uuid


load_dotenv()

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "iplx11_secret_key_change_later"
)

ALGORITHM = "HS256"

router = APIRouter()

security = HTTPBearer()
# =====================================
# PROFILE IMAGE STORAGE
# =====================================

PROFILE_UPLOAD_DIR = (
    Path(__file__).resolve().parent.parent
    / "uploads"
    / "profiles"
)

PROFILE_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_IMAGE_SIZE = 2 * 1024 * 1024

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
}

# =====================================
# REQUEST MODELS
# =====================================

class ProfileUpdateRequest(BaseModel):
    name: str
    username: str
    favourite_team: str = ""
    favourite_players: List[str] = Field(default_factory=list)


class RoleUpdateRequest(BaseModel):
    role: str


class StatusUpdateRequest(BaseModel):
    status: str


# =====================================
# AUTHENTICATION - VERIFY JWT
# =====================================

def get_authenticated_user(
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
            SELECT id, name, username, email, role, status
            FROM users
            WHERE id = %s
            """,
            (user_id,)
        )

        current_user = cursor.fetchone()

        if not current_user:
            raise HTTPException(
                status_code=401,
                detail="User Not Found"
            )

        if current_user["status"].lower() != "active":
            raise HTTPException(
                status_code=403,
                detail="Your account is inactive"
            )

        return current_user

    finally:
        cursor.close()
        db.close()


# =====================================
# ADMIN AUTHORIZATION
# =====================================

def get_admin_user(
    current_user: dict = Depends(get_authenticated_user)
):

    if current_user["role"].lower() != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user


# =====================================
# GET ALL USERS - ADMIN ONLY
# =====================================

@router.get("/")
def get_users(
    admin: dict = Depends(get_admin_user)
):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT
                id,
                name,
                username,
                email,
                role,
                status,
                created_at
            FROM users
            ORDER BY id DESC
            """
        )

        users = cursor.fetchall()

        return {
            "message": "Users Retrieved Successfully!",
            "users": users
        }

    finally:
        cursor.close()
        db.close()


# =====================================
# GET SINGLE USER
# USER CAN VIEW OWN PROFILE
# ADMIN CAN VIEW ANY PROFILE
# =====================================

@router.get("/{user_id}")
def get_user(
    user_id: int,
    current_user: dict = Depends(get_authenticated_user)
):

    is_admin = current_user["role"].lower() == "admin"

    if not is_admin and current_user["id"] != user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only access your own profile"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT
                id,
                name,
                username,
                email,
                favourite_team,
                favourite_players,
                 profile_image,
                role,
                status,
                created_at
            FROM users
            WHERE id = %s
            """,
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        try:
            user["favourite_players"] = (
                json.loads(user["favourite_players"])
                if user["favourite_players"]
                else []
            )
        except (ValueError, TypeError):
            user["favourite_players"] = []

        return {
            "message": "User Retrieved Successfully!",
            "user": user
        }

    finally:
        cursor.close()
        db.close()


# =====================================
# UPDATE USER PROFILE
# USER CAN UPDATE OWN PROFILE
# =====================================

@router.put("/{user_id}")
def update_user(
    user_id: int,
    profile: ProfileUpdateRequest,
    current_user: dict = Depends(get_authenticated_user)
):

    is_admin = current_user["role"].lower() == "admin"

    if not is_admin and current_user["id"] != user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only update your own profile"
        )

    if not profile.name.strip() or not profile.username.strip():
        raise HTTPException(
            status_code=400,
            detail="Name and username are required"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT id
            FROM users
            WHERE username = %s AND id != %s
            """,
            (profile.username.strip(), user_id)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="Username already exists"
            )

        cursor.execute(
            """
            UPDATE users
            SET
                name = %s,
                username = %s,
                favourite_team = %s,
                favourite_players = %s
            WHERE id = %s
            """,
            (
                profile.name.strip(),
                profile.username.strip(),
                profile.favourite_team,
                json.dumps(profile.favourite_players),
                user_id
            )
        )

        if cursor.rowcount == 0:

            cursor.execute(
                "SELECT id FROM users WHERE id = %s",
                (user_id,)
            )

            if not cursor.fetchone():
                raise HTTPException(
                    status_code=404,
                    detail="User not found"
                )

        db.commit()

        return {
            "message": "Profile updated successfully!"
        }

    finally:
        cursor.close()
        db.close()

# =====================================
# UPLOAD PROFILE IMAGE
# =====================================

@router.post("/{user_id}/profile-image")
async def upload_profile_image(
    user_id: int,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_authenticated_user)
):

    is_admin = current_user["role"].lower() == "admin"

    if not is_admin and current_user["id"] != user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only update your own profile image"
        )

    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    image_data = await file.read(MAX_IMAGE_SIZE + 1)

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Please select an image"
        )

    if len(image_data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 2 MB"
        )

    # Verify actual image format
    valid_image = (
        image_data.startswith(b"\xff\xd8\xff")
        if file.content_type == "image/jpeg"
        else image_data.startswith(b"\x89PNG\r\n\x1a\n")
        if file.content_type == "image/png"
        else image_data.startswith(b"RIFF")
        and image_data[8:12] == b"WEBP"
        if file.content_type == "image/webp"
        else False
    )

    if not valid_image:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    new_file_path = None

    try:

        cursor.execute(
            "SELECT profile_image FROM users WHERE id = %s",
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        extension = ALLOWED_IMAGE_TYPES[file.content_type]

        filename = f"{uuid.uuid4().hex}{extension}"

        new_file_path = PROFILE_UPLOAD_DIR / filename

        with open(new_file_path, "wb") as image_file:
            image_file.write(image_data)

        image_url = f"/uploads/profiles/{filename}"

        cursor.execute(
            """
            UPDATE users
            SET profile_image = %s
            WHERE id = %s
            """,
            (image_url, user_id)
        )

        db.commit()

        # Delete previous profile image after successful update
        old_image = user.get("profile_image")

        if old_image and old_image.startswith("/uploads/profiles/"):
            old_filename = old_image.rsplit("/", 1)[-1]

            if old_filename == Path(old_filename).name:
                old_path = PROFILE_UPLOAD_DIR / old_filename

                if old_path.is_file():
                    old_path.unlink()

        return {
            "message": "Profile image uploaded successfully!",
            "profile_image": image_url
        }

    except Exception:
        db.rollback()

        if new_file_path and new_file_path.exists():
            new_file_path.unlink()

        raise

    finally:
        cursor.close()
        db.close()


# =====================================
# REMOVE PROFILE IMAGE
# =====================================

@router.delete("/{user_id}/profile-image")
def remove_profile_image(
    user_id: int,
    current_user: dict = Depends(get_authenticated_user)
):

    is_admin = current_user["role"].lower() == "admin"

    if not is_admin and current_user["id"] != user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only remove your own profile image"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT profile_image FROM users WHERE id = %s",
            (user_id,)
        )

        user = cursor.fetchone()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        old_image = user.get("profile_image")

        cursor.execute(
            """
            UPDATE users
            SET profile_image = NULL
            WHERE id = %s
            """,
            (user_id,)
        )

        db.commit()

        if old_image and old_image.startswith("/uploads/profiles/"):
            old_filename = old_image.rsplit("/", 1)[-1]

            if old_filename == Path(old_filename).name:
                old_path = PROFILE_UPLOAD_DIR / old_filename

                if old_path.is_file():
                    old_path.unlink()

        return {
            "message": "Profile image removed successfully!"
        }

    finally:
        cursor.close()
        db.close()


# =====================================
# ADMIN - CHANGE USER ROLE
# =====================================

@router.put("/admin/{user_id}/role")
def update_user_role(
    user_id: int,
    data: RoleUpdateRequest,
    admin: dict = Depends(get_admin_user)
):

    new_role = data.role.strip().lower()

    if new_role not in ["admin", "user"]:
        raise HTTPException(
            status_code=400,
            detail="Role must be admin or user"
        )

    if admin["id"] == user_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot change your own admin role"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            "SELECT id, role FROM users WHERE id = %s",
            (user_id,)
        )

        target_user = cursor.fetchone()

        if not target_user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        old_role = target_user["role"].lower()

        if old_role == "admin" and new_role == "user":

            cursor.execute(
                """
                SELECT COUNT(*) AS total
                FROM users
                WHERE LOWER(role) = 'admin'
                AND LOWER(status) = 'active'
                """
            )

            active_admins = cursor.fetchone()["total"]

            if active_admins <= 1:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot remove the last active admin"
                )

        cursor.execute(
            """
            UPDATE users
            SET role = %s
            WHERE id = %s
            """,
            (new_role, user_id)
        )

        db.commit()

        return {
            "message": "User role updated successfully!",
            "user_id": user_id,
            "role": new_role
        }

    finally:
        cursor.close()
        db.close()


# =====================================
# ADMIN - ACTIVATE / DEACTIVATE USER
# =====================================

@router.put("/admin/{user_id}/status")
def update_user_status(
    user_id: int,
    data: StatusUpdateRequest,
    admin: dict = Depends(get_admin_user)
):

    new_status = data.status.strip().capitalize()

    if new_status not in ["Active", "Inactive"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Active or Inactive"
        )

    if admin["id"] == user_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot change your own account status"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT id, role, status
            FROM users
            WHERE id = %s
            """,
            (user_id,)
        )

        target_user = cursor.fetchone()

        if not target_user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        if (
            target_user["role"].lower() == "admin"
            and new_status == "Inactive"
            and target_user["status"].lower() == "active"
        ):

            cursor.execute(
                """
                SELECT COUNT(*) AS total
                FROM users
                WHERE LOWER(role) = 'admin'
                AND LOWER(status) = 'active'
                """
            )

            active_admins = cursor.fetchone()["total"]

            if active_admins <= 1:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot deactivate the last active admin"
                )

        cursor.execute(
            """
            UPDATE users
            SET status = %s
            WHERE id = %s
            """,
            (new_status, user_id)
        )

        db.commit()

        return {
            "message": "User status updated successfully!",
            "user_id": user_id,
            "status": new_status
        }

    finally:
        cursor.close()
        db.close()


# =====================================
# ADMIN - DELETE USER
# =====================================

@router.delete("/admin/{user_id}")
def delete_user(
    user_id: int,
    admin: dict = Depends(get_admin_user)
):

    if admin["id"] == user_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot delete your own account"
        )

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT id, role, status
            FROM users
            WHERE id = %s
            """,
            (user_id,)
        )

        target_user = cursor.fetchone()

        if not target_user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        if (
            target_user["role"].lower() == "admin"
            and target_user["status"].lower() == "active"
        ):

            cursor.execute(
                """
                SELECT COUNT(*) AS total
                FROM users
                WHERE LOWER(role) = 'admin'
                AND LOWER(status) = 'active'
                """
            )

            active_admins = cursor.fetchone()["total"]

            if active_admins <= 1:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot delete the last active admin"
                )

        cursor.execute(
            "DELETE FROM users WHERE id = %s",
            (user_id,)
        )

        db.commit()

        return {
            "message": "User deleted successfully!",
            "user_id": user_id
        }

    finally:
        cursor.close()
        db.close()
