import json

from typing import Optional, Any
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from database import get_db_connection
from routers.users import get_admin_user

router = APIRouter()


class PlayerRequest(BaseModel):
    name: str
    country: str
    role: str
    jersey: int
    team: str
    image: str = ""

    # FULL PLAYER DATA
    season_stats: Optional[Any] = None
    stats: Optional[Any] = None


# CONVERT JSON DATA
def convert_player_data(player):

    if player.get("season_stats"):
        if isinstance(player["season_stats"], str):
            player["season_stats"] = json.loads(
                player["season_stats"]
            )

    if player.get("stats"):
        if isinstance(player["stats"], str):
            player["stats"] = json.loads(
                player["stats"]
            )

    return player


# ADD PLAYER
@router.post("/")
def add_player(
    player: PlayerRequest,
    admin: dict = Depends(get_admin_user)
):

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO players
            (
                name, country, role, jersey,
                team, image, season_stats, stats
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                player.name,
                player.country,
                player.role,
                player.jersey,
                player.team,
                player.image,
                json.dumps(player.season_stats)
                if player.season_stats is not None else None,
                json.dumps(player.stats)
                if player.stats is not None else None
            )
        )

        db.commit()

        return {
            "message": "Player Added Successfully!",
            "player_id": cursor.lastrowid
        }

    finally:
        cursor.close()
        db.close()


# GET ALL PLAYERS
@router.get("/")
def get_players():

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM players ORDER BY id ASC"
        )

        players = cursor.fetchall()

        players = [
            convert_player_data(player)
            for player in players
        ]

        return {
            "message": "Players Retrieved Successfully!",
            "players": players
        }

    finally:
        cursor.close()
        db.close()


# GET SINGLE PLAYER
@router.get("/{player_id}")
def get_player(player_id: int):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM players WHERE id = %s",
            (player_id,)
        )

        player = cursor.fetchone()

        if not player:
            raise HTTPException(
                status_code=404,
                detail="Player Not Found"
            )

        player = convert_player_data(player)

        return {
            "message": "Player Retrieved Successfully!",
            "player": player
        }

    finally:
        cursor.close()
        db.close()


# UPDATE PLAYER
@router.put("/{player_id}")
def update_player(
    player_id: int,
    player: PlayerRequest,
    admin: dict = Depends(get_admin_user)
):

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            "SELECT id FROM players WHERE id = %s",
            (player_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Player Not Found"
            )

        cursor.execute(
            """
            UPDATE players
            SET name = %s,
                country = %s,
                role = %s,
                jersey = %s,
                team = %s,
                image = %s,
                season_stats = COALESCE(%s, season_stats),
                stats = COALESCE(%s, stats)
            WHERE id = %s
            """,
            (
                player.name,
                player.country,
                player.role,
                player.jersey,
                player.team,
                player.image,
                json.dumps(player.season_stats)
                if player.season_stats is not None else None,
                json.dumps(player.stats)
                if player.stats is not None else None,
                player_id
            )
        )

        db.commit()

        return {
            "message": "Player Updated Successfully!"
        }

    finally:
        cursor.close()
        db.close()


# DELETE PLAYER
@router.delete("/{player_id}")
def delete_player(
    player_id: int,
    admin: dict = Depends(get_admin_user)
):

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            "SELECT id FROM players WHERE id = %s",
            (player_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Player Not Found"
            )

        cursor.execute(
            "DELETE FROM players WHERE id = %s",
            (player_id,)
        )

        db.commit()

        return {
            "message": "Player Deleted Successfully!"
        }

    finally:
        cursor.close()
        db.close()
