from fastapi import APIRouter, HTTPException, Depends
from routers.users import get_admin_user
from pydantic import BaseModel
from database import get_db_connection
from datetime import datetime

router = APIRouter(prefix="/matches", tags=["Matches"])


class MatchRequest(BaseModel):
    tournament: str
    team1: str
    team2: str
    status: str = "UPCOMING"
    score1: str = ""
    score2: str = ""
    overs1: str = ""
    overs2: str = ""
    date: str = ""
    time: str = ""
    venue: str = ""
    result: str = ""


def convert_date(date_value):
    if not date_value:
        return None

    formats = [
        "%Y-%m-%d",
        "%d %B %Y",
        "%d %b %Y",
    ]

    for date_format in formats:
        try:
            return datetime.strptime(
                date_value, date_format
            ).date()
        except ValueError:
            continue

    raise HTTPException(
        status_code=400,
        detail="Invalid date format. Use YYYY-MM-DD or DD Month YYYY."
    )


def format_match(match):
    if match.get("date"):
        match["date"] = match["date"].strftime("%d %b %Y")

    return match


# GET ALL MATCHES
@router.get("/")
def get_matches():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                status,
                tournament,
                team1,
                team2,
                score1,
                overs1,
                score2,
                overs2,
                match_date AS date,
                match_time AS time,
                venue,
                result
            FROM matches
            ORDER BY match_date DESC, id ASC
        """)

        matches = cursor.fetchall()

        matches = [
            format_match(match)
            for match in matches
        ]

        return {
            "message": "Matches Retrieved Successfully!",
            "matches": matches
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# GET SINGLE MATCH
@router.get("/{match_id}")
def get_match(match_id: int):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                status,
                tournament,
                team1,
                team2,
                score1,
                overs1,
                score2,
                overs2,
                match_date AS date,
                match_time AS time,
                venue,
                result
            FROM matches
            WHERE id = %s
        """, (match_id,))

        match = cursor.fetchone()

        if not match:
            raise HTTPException(
                status_code=404,
                detail="Match Not Found!"
            )

        return {
            "message": "Match Retrieved Successfully!",
            "match": format_match(match)
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# ADD MATCH
@router.post("/")
def add_match(
    match: MatchRequest,
    admin: dict = Depends(get_admin_user)
):

    connection = None
    cursor = None

    try:
        if match.team1.strip().lower() == match.team2.strip().lower():
            raise HTTPException(
                status_code=400,
                detail="Please select different teams."
            )

        connection = get_db_connection()
        cursor = connection.cursor()

        match_date = convert_date(match.date)

        cursor.execute("""
            INSERT INTO matches (
                status,
                tournament,
                team1,
                team2,
                score1,
                overs1,
                score2,
                overs2,
                match_date,
                match_time,
                venue,
                result
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            match.status.upper(),
            match.tournament,
            match.team1,
            match.team2,
            match.score1 or None,
            match.overs1 or None,
            match.score2 or None,
            match.overs2 or None,
            match_date,
            match.time or None,
            match.venue or None,
            match.result or None
        ))

        connection.commit()

        new_id = cursor.lastrowid

        return {
            "message": "Match Added Successfully!",
            "match_id": new_id
        }

    except HTTPException:
        raise

    except Exception as e:
        if connection:
            connection.rollback()
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# UPDATE MATCH
@router.put("/{match_id}")
def update_match(
    match_id: int,
    match: MatchRequest,
    admin: dict = Depends(get_admin_user)
):

    connection = None
    cursor = None

    try:
        if match.team1.strip().lower() == match.team2.strip().lower():
            raise HTTPException(
                status_code=400,
                detail="Please select different teams."
            )

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM matches WHERE id = %s",
            (match_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Match Not Found!"
            )

        match_date = convert_date(match.date)

        cursor.execute("""
            UPDATE matches
            SET
                status = %s,
                tournament = %s,
                team1 = %s,
                team2 = %s,
                score1 = %s,
                overs1 = %s,
                score2 = %s,
                overs2 = %s,
                match_date = %s,
                match_time = %s,
                venue = %s,
                result = %s
            WHERE id = %s
        """, (
            match.status.upper(),
            match.tournament,
            match.team1,
            match.team2,
            match.score1 or None,
            match.overs1 or None,
            match.score2 or None,
            match.overs2 or None,
            match_date,
            match.time or None,
            match.venue or None,
            match.result or None,
            match_id
        ))

        connection.commit()

        return {
            "message": "Match Updated Successfully!"
        }

    except HTTPException:
        raise

    except Exception as e:
        if connection:
            connection.rollback()
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# DELETE MATCH
@router.delete("/{match_id}")
def delete_match(
    match_id: int,
    admin: dict = Depends(get_admin_user)
):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM matches WHERE id = %s",
            (match_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Match Not Found!"
            )

        cursor.execute(
            "DELETE FROM matches WHERE id = %s",
            (match_id,)
        )

        connection.commit()

        return {
            "message": "Match Deleted Successfully!"
        }

    except HTTPException:
        raise

    except Exception as e:
        if connection:
            connection.rollback()
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()