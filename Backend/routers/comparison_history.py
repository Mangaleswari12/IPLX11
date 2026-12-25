from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from database import get_db_connection

from dotenv import load_dotenv
import jwt
import os

load_dotenv()

router = APIRouter()
security = HTTPBearer()

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "iplx11_secret_key_change_later"
)

ALGORITHM = "HS256"


# =================================
# REQUEST MODEL
# =================================

class ComparisonRequest(BaseModel):
    player1_id: int
    player2_id: int
    player1_name: str
    player2_name: str
    format: str = "odi"
    category: str = "batting"


# =================================
# USER / ADMIN JWT VERIFICATION
# =================================

def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload["sub"])
        role = payload.get("role", "").lower()

        if role not in ["admin", "user"]:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

        return user_id

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or Expired Token"
        )


# =================================
# GET COMPARISON HISTORY
# =================================

@router.get("/")
def get_comparison_history(
    user_id: int = Depends(get_current_user_id)
):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:

        cursor.execute(
            """
            SELECT *
            FROM comparison_history
            WHERE user_id = %s
            ORDER BY compared_at DESC
            """,
            (user_id,)
        )

        history = cursor.fetchall()

        return history

    finally:
        cursor.close()
        db.close()


# =================================
# SAVE COMPARISON
# =================================

@router.post("/")
def save_comparison(
    data: ComparisonRequest,
    user_id: int = Depends(get_current_user_id)
):

    if data.player1_id == data.player2_id:
        raise HTTPException(
            status_code=400,
            detail="Cannot compare the same player"
        )

    db = get_db_connection()
    cursor = db.cursor()

    try:

        cursor.execute(
            """
            INSERT INTO comparison_history
            (
                user_id,
                player1_id,
                player2_id,
                player1_name,
                player2_name,
                `format`,
                category
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                user_id,
                data.player1_id,
                data.player2_id,
                data.player1_name,
                data.player2_name,
                data.format,
                data.category
            )
        )

        db.commit()

        return {
            "message": "Comparison saved successfully",
            "id": cursor.lastrowid
        }

    finally:
        cursor.close()
        db.close()


# =================================
# DELETE ONE HISTORY
# =================================

@router.delete("/{history_id}")
def delete_comparison(
    history_id: int,
    user_id: int = Depends(get_current_user_id)
):

    db = get_db_connection()
    cursor = db.cursor()

    try:

        cursor.execute(
            """
            DELETE FROM comparison_history
            WHERE id = %s AND user_id = %s
            """,
            (history_id, user_id)
        )

        db.commit()

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Comparison history not found"
            )

        return {
            "message": "Comparison deleted successfully"
        }

    finally:
        cursor.close()
        db.close()


# =================================
# CLEAR ALL HISTORY
# =================================

@router.delete("/")
def clear_comparison_history(
    user_id: int = Depends(get_current_user_id)
):

    db = get_db_connection()
    cursor = db.cursor()

    try:

        cursor.execute(
            """
            DELETE FROM comparison_history
            WHERE user_id = %s
            """,
            (user_id,)
        )

        db.commit()

        return {
            "message": "Comparison history cleared successfully"
        }

    finally:
        cursor.close()
        db.close()