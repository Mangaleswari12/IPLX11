from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from database import get_db_connection
from routers.users import get_admin_user

router = APIRouter(
    prefix="/teams",
    tags=["Teams"]
)


class TeamRequest(BaseModel):
    name: str
    short_name: str
    city: str
    ground: str
    titles: int = 0


# GET ALL TEAMS
@router.get("/")
def get_teams():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, name, short_name, city, ground, titles
            FROM teams
            ORDER BY id ASC
        """)

        teams = cursor.fetchall()

        return {
            "message": "Teams Retrieved Successfully!",
            "teams": teams
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# GET SINGLE TEAM
@router.get("/{team_id}")
def get_team(team_id: int):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM teams WHERE id = %s",
            (team_id,)
        )

        team = cursor.fetchone()

        if not team:
            raise HTTPException(
                status_code=404,
                detail="Team Not Found!"
            )

        return {
            "message": "Team Retrieved Successfully!",
            "team": team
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


# ADD TEAM
@router.post("/")
def add_team(
    team: TeamRequest,
    admin: dict = Depends(get_admin_user)
):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM teams WHERE short_name = %s",
            (team.short_name.upper(),)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="Team Short Name Already Exists!"
            )

        cursor.execute("""
            INSERT INTO teams
            (name, short_name, city, ground, titles)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            team.name,
            team.short_name.upper(),
            team.city,
            team.ground,
            team.titles
        ))

        connection.commit()

        return {
            "message": "Team Added Successfully!",
            "team_id": cursor.lastrowid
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


# UPDATE TEAM
@router.put("/{team_id}")
def update_team(
    team_id: int,
    team: TeamRequest,
    admin: dict = Depends(get_admin_user)
):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM teams WHERE id = %s",
            (team_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Team Not Found!"
            )

        cursor.execute(
            """
            SELECT id FROM teams
            WHERE short_name = %s AND id != %s
            """,
            (team.short_name.upper(), team_id)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="Team Short Name Already Exists!"
            )

        cursor.execute("""
            UPDATE teams
            SET name = %s,
                short_name = %s,
                city = %s,
                ground = %s,
                titles = %s
            WHERE id = %s
        """, (
            team.name,
            team.short_name.upper(),
            team.city,
            team.ground,
            team.titles,
            team_id
        ))

        connection.commit()

        return {
            "message": "Team Updated Successfully!"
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


# DELETE TEAM
@router.delete("/{team_id}")
def delete_team(
    team_id: int,
    admin: dict = Depends(get_admin_user)
):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM teams WHERE id = %s",
            (team_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Team Not Found!"
            )

        cursor.execute(
            "DELETE FROM teams WHERE id = %s",
            (team_id,)
        )

        connection.commit()

        return {
            "message": "Team Deleted Successfully!"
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