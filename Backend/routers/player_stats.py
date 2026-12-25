from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database import get_db_connection

router = APIRouter()


class PlayerStatsRequest(BaseModel):
    player_id: int
    matches: int = 0
    innings: int = 0
    runs: int = 0
    highest_score: int = 0
    batting_average: float = 0
    strike_rate: float = 0
    centuries: int = 0
    half_centuries: int = 0
    fours: int = 0
    sixes: int = 0
    wickets: int = 0
    economy: float = 0
    best_bowling: str = ""


# ADD PLAYER STATS
@router.post("/")
def add_player_stats(stats: PlayerStatsRequest):

    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            "SELECT id FROM players WHERE id = %s",
            (stats.player_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Player not found"
            )

        cursor.execute(
            "SELECT id FROM player_stats WHERE player_id = %s",
            (stats.player_id,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="Player statistics already exist"
            )

        cursor.execute(
            """
            INSERT INTO player_stats (
                player_id, matches, innings, runs,
                highest_score, batting_average, strike_rate,
                centuries, half_centuries, fours, sixes,
                wickets, economy, best_bowling
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                stats.player_id,
                stats.matches,
                stats.innings,
                stats.runs,
                stats.highest_score,
                stats.batting_average,
                stats.strike_rate,
                stats.centuries,
                stats.half_centuries,
                stats.fours,
                stats.sixes,
                stats.wickets,
                stats.economy,
                stats.best_bowling
            )
        )

        db.commit()

        return {"message": "Player Statistics Added Successfully!"}

    finally:
        cursor.close()
        db.close()


# GET PLAYER STATS
@router.get("/{player_id}")
def get_player_stats(player_id: int):

    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM player_stats WHERE player_id = %s",
            (player_id,)
        )

        stats = cursor.fetchone()

        if not stats:
            raise HTTPException(
                status_code=404,
                detail="Player statistics not found"
            )

        return {
            "message": "Player Statistics Retrieved Successfully!",
            "stats": stats
        }

    finally:
        cursor.close()
        db.close()