from fastapi import APIRouter, HTTPException, Depends
from routers.users import get_admin_user
from pydantic import BaseModel
from typing import Optional
from database import get_db_connection

router = APIRouter(
    prefix="/ipl-2027",
    tags=["IPL 2027 Tracker"]
)


# ==============================
# REQUEST MODELS
# ==============================

class PlayerRequest(BaseModel):
    team: str
    player_name: str
    is_overseas: bool = False
    sort_order: int = 0
    is_traded: bool = False


class TradeRequest(BaseModel):
    player_name: str
    from_team: str
    to_team: str
    trade_date: str


class PurseRequest(BaseModel):
    spent: float
    remaining: float
    retained: int
    overseas: int
    slots: int
    overseas_slots: int


# ==============================
# GET RETAINED PLAYERS
# PUBLIC
# ==============================

@router.get("/retained")
def get_retained_players():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT team, player_name
            FROM ipl2027_retained_players
            ORDER BY team, sort_order, id
        """)

        rows = cursor.fetchall()
        result = {}

        for row in rows:
            result.setdefault(row["team"], []).append(row["player_name"])

        return [
            {"team": team, "players": players}
            for team, players in result.items()
        ]

    finally:
        cursor.close()
        db.close()


# ==============================
# GET RETAINED PLAYERS WITH IDs
# ADMIN ONLY
# ==============================

@router.get("/retained/manage")
def manage_retained_players(
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT id, team, player_name, is_overseas, is_traded, sort_order
            FROM ipl2027_retained_players
            ORDER BY team, sort_order, id
        """)
        return cursor.fetchall()

    finally:
        cursor.close()
        db.close()


# ==============================
# ADD RETAINED PLAYER
# ADMIN ONLY
# ==============================

@router.post("/retained")
def add_retained_player(
    player: PlayerRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            INSERT INTO ipl2027_retained_players
            (team, player_name, is_overseas, is_traded, sort_order)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            player.team,
            player.player_name,
            player.is_overseas,
            player.is_traded,
            player.sort_order
        ))

        db.commit()

        return {
            "message": "Retained player added successfully",
            "id": cursor.lastrowid
        }

    finally:
        cursor.close()
        db.close()


# ==============================
# EDIT RETAINED PLAYER
# ADMIN ONLY
# ==============================

@router.put("/retained/{player_id}")
def update_retained_player(
    player_id: int,
    player: PlayerRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            UPDATE ipl2027_retained_players
            SET team=%s,
                player_name=%s,
                is_overseas=%s,
                is_traded=%s,
                sort_order=%s
            WHERE id=%s
        """, (
            player.team,
            player.player_name,
            player.is_overseas,
            player.is_traded,
            player.sort_order,
            player_id
        ))

        if cursor.rowcount == 0:
            raise HTTPException(404, "Retained player not found")

        db.commit()
        return {"message": "Retained player updated successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# DELETE RETAINED PLAYER
# ADMIN ONLY
# ==============================

@router.delete("/retained/{player_id}")
def delete_retained_player(
    player_id: int,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            "DELETE FROM ipl2027_retained_players WHERE id=%s",
            (player_id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(404, "Retained player not found")

        db.commit()
        return {"message": "Retained player deleted successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# RELEASED PLAYERS
# ==============================

@router.get("/released")
def get_released_players():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT team, player_name
            FROM ipl2027_released_players
            ORDER BY team, sort_order, id
        """)

        rows = cursor.fetchall()
        result = {}

        for row in rows:
            result.setdefault(row["team"], []).append(row["player_name"])

        return [
            {"team": team, "players": players}
            for team, players in result.items()
        ]

    finally:
        cursor.close()
        db.close()


# ==============================
# MANAGE RELEASED PLAYERS
# ADMIN ONLY
# ==============================

@router.get("/released/manage")
def manage_released_players(
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT id, team, player_name, is_overseas, sort_order
            FROM ipl2027_released_players
            ORDER BY team, sort_order, id
        """)
        return cursor.fetchall()

    finally:
        cursor.close()
        db.close()


# ==============================
# ADD RELEASED PLAYER
# ADMIN ONLY
# ==============================

@router.post("/released")
def add_released_player(
    player: PlayerRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            INSERT INTO ipl2027_released_players
            (team, player_name, is_overseas, sort_order)
            VALUES (%s, %s, %s, %s)
        """, (
            player.team,
            player.player_name,
            player.is_overseas,
            player.sort_order
        ))

        db.commit()

        return {
            "message": "Released player added successfully",
            "id": cursor.lastrowid
        }

    finally:
        cursor.close()
        db.close()


# ==============================
# UPDATE RELEASED PLAYER
# ADMIN ONLY
# ==============================

@router.put("/released/{player_id}")
def update_released_player(
    player_id: int,
    player: PlayerRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            UPDATE ipl2027_released_players
            SET team=%s,
                player_name=%s,
                is_overseas=%s,
                sort_order=%s
            WHERE id=%s
        """, (
            player.team,
            player.player_name,
            player.is_overseas,
            player.sort_order,
            player_id
        ))

        if cursor.rowcount == 0:
            raise HTTPException(404, "Released player not found")

        db.commit()
        return {"message": "Released player updated successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# DELETE RELEASED PLAYER
# ADMIN ONLY
# ==============================

@router.delete("/released/{player_id}")
def delete_released_player(
    player_id: int,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            "DELETE FROM ipl2027_released_players WHERE id=%s",
            (player_id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(404, "Released player not found")

        db.commit()
        return {"message": "Released player deleted successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# PLAYER TRADES
# ==============================

@router.get("/trades")
def get_player_trades():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                id,
                player_name AS player,
                from_team AS fromTeam,
                to_team AS toTeam,
                trade_date AS date
            FROM ipl2027_trades
            ORDER BY id
        """)
        return cursor.fetchall()

    finally:
        cursor.close()
        db.close()


# ==============================
# ADD TRADE
# ADMIN ONLY
# ==============================

@router.post("/trades")
def add_trade(
    trade: TradeRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            INSERT INTO ipl2027_trades
            (player_name, from_team, to_team, trade_date)
            VALUES (%s, %s, %s, %s)
        """, (
            trade.player_name,
            trade.from_team,
            trade.to_team,
            trade.trade_date
        ))

        db.commit()

        return {
            "message": "Trade added successfully",
            "id": cursor.lastrowid
        }

    finally:
        cursor.close()
        db.close()


# ==============================
# UPDATE TRADE
# ADMIN ONLY
# ==============================

@router.put("/trades/{trade_id}")
def update_trade(
    trade_id: int,
    trade: TradeRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            UPDATE ipl2027_trades
            SET player_name=%s,
                from_team=%s,
                to_team=%s,
                trade_date=%s
            WHERE id=%s
        """, (
            trade.player_name,
            trade.from_team,
            trade.to_team,
            trade.trade_date,
            trade_id
        ))

        if cursor.rowcount == 0:
            raise HTTPException(404, "Trade not found")

        db.commit()
        return {"message": "Trade updated successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# DELETE TRADE
# ADMIN ONLY
# ==============================

@router.delete("/trades/{trade_id}")
def delete_trade(
    trade_id: int,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute(
            "DELETE FROM ipl2027_trades WHERE id=%s",
            (trade_id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(404, "Trade not found")

        db.commit()
        return {"message": "Trade deleted successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# TEAM PURSE
# ==============================

@router.get("/purse")
def get_team_purse():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                team,
                spent,
                remaining,
                retained,
                overseas,
                slots,
                overseas_slots AS overseasSlots
            FROM ipl2027_team_purse
            ORDER BY id
        """)
        return cursor.fetchall()

    finally:
        cursor.close()
        db.close()


# ==============================
# UPDATE TEAM PURSE
# ADMIN ONLY
# ==============================

@router.put("/purse/{team}")
def update_team_purse(
    team: str,
    purse: PurseRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            UPDATE ipl2027_team_purse
            SET spent=%s,
                remaining=%s,
                retained=%s,
                overseas=%s,
                slots=%s,
                overseas_slots=%s
            WHERE team=%s
        """, (
            purse.spent,
            purse.remaining,
            purse.retained,
            purse.overseas,
            purse.slots,
            purse.overseas_slots,
            team.upper()
        ))

        if cursor.rowcount == 0:
            raise HTTPException(404, "Team purse not found")

        db.commit()
        return {"message": "Team purse updated successfully"}

    finally:
        cursor.close()
        db.close()


# ==============================
# IPL 2027 AUCTION RESULTS
# ==============================

class AuctionResultRequest(BaseModel):
    player_name: str
    team: Optional[str] = None
    price: float = 0
    status: str = "Sold"
    sort_order: int = 0


# GET AUCTION RESULTS
# PUBLIC

@router.get("/auction-results")
def get_auction_results():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT * FROM ipl2027_auction_results
        ORDER BY sort_order ASC, id ASC
    """)

    results = cursor.fetchall()

    cursor.close()
    conn.close()

    return results


# ADD AUCTION RESULT
# ADMIN ONLY

@router.post("/auction-results")
def add_auction_result(
    data: AuctionResultRequest,
    admin: dict = Depends(get_admin_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO ipl2027_auction_results
        (player_name, team, price, status, sort_order)
        VALUES (%s, %s, %s, %s, %s)
    """, (
        data.player_name,
        data.team,
        data.price,
        data.status,
        data.sort_order
    ))

    conn.commit()
    new_id = cursor.lastrowid

    cursor.close()
    conn.close()

    return {
        "message": "Auction result added successfully",
        "id": new_id
    }


# UPDATE AUCTION RESULT
# ADMIN ONLY

@router.put("/auction-results/{result_id}")
def update_auction_result(
    result_id: int,
    data: AuctionResultRequest,
    admin: dict = Depends(get_admin_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE ipl2027_auction_results
        SET player_name=%s, team=%s, price=%s,
            status=%s, sort_order=%s
        WHERE id=%s
    """, (
        data.player_name,
        data.team,
        data.price,
        data.status,
        data.sort_order,
        result_id
    ))

    conn.commit()

    if cursor.rowcount == 0:
        cursor.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Auction result not found")

    cursor.close()
    conn.close()

    return {"message": "Auction result updated successfully"}


# DELETE AUCTION RESULT
# ADMIN ONLY

@router.delete("/auction-results/{result_id}")
def delete_auction_result(
    result_id: int,
    admin: dict = Depends(get_admin_user)
):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        "DELETE FROM ipl2027_auction_results WHERE id=%s",
        (result_id,)
    )

    conn.commit()

    if cursor.rowcount == 0:
        cursor.close()
        conn.close()
        raise HTTPException(status_code=404, detail="Auction result not found")

    cursor.close()
    conn.close()

    return {"message": "Auction result deleted successfully"}


# ==============================
# IPL 2027 AUCTION SETTINGS
# ==============================

class AuctionSettingsRequest(BaseModel):
    auction_date: str
    auction_time: str
    venue: str


# GET AUCTION SETTINGS
# PUBLIC

@router.get("/auction-settings")
def get_auction_settings():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                DATE_FORMAT(auction_date, '%Y-%m-%d') AS date,
                TIME_FORMAT(auction_time, '%H:%i') AS time,
                venue
            FROM ipl2027_auction_settings
            WHERE id = 1
        """)

        result = cursor.fetchone()

        if not result:
            raise HTTPException(
                status_code=404,
                detail="Auction settings not found"
            )

        return result

    finally:
        cursor.close()
        db.close()


# UPDATE AUCTION SETTINGS
# ADMIN ONLY

@router.put("/auction-settings")
def update_auction_settings(
    data: AuctionSettingsRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            SELECT id
            FROM ipl2027_auction_settings
            WHERE id = 1
        """)

        if not cursor.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Auction settings not found"
            )

        cursor.execute("""
            UPDATE ipl2027_auction_settings
            SET auction_date = %s,
                auction_time = %s,
                venue = %s
            WHERE id = 1
        """, (
            data.auction_date,
            data.auction_time,
            data.venue
        ))

        db.commit()

        return {
            "message": "Auction settings updated successfully"
        }

    finally:
        cursor.close()
        db.close()


# ==============================
# IPL 2027 SEASON SETTINGS
# ==============================

class SeasonSettingsRequest(BaseModel):
    season_start_date: str
    season_start_time: str
    season_venue: str


# GET SEASON SETTINGS
# PUBLIC

@router.get("/season-settings")
def get_season_settings():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                DATE_FORMAT(season_start_date, '%Y-%m-%d') AS season_start_date,
                TIME_FORMAT(season_start_time, '%H:%i:%s') AS season_start_time,
                season_venue
            FROM ipl2027_season_settings
            ORDER BY id ASC
            LIMIT 1
        """)

        result = cursor.fetchone()

        if not result:
            raise HTTPException(
                status_code=404,
                detail="Season settings not found"
            )

        return result

    finally:
        cursor.close()
        db.close()


# UPDATE SEASON SETTINGS
# ADMIN ONLY

@router.put("/season-settings")
def update_season_settings(
    data: SeasonSettingsRequest,
    admin: dict = Depends(get_admin_user)
):
    db = get_db_connection()
    cursor = db.cursor()

    try:
        cursor.execute("""
            SELECT id
            FROM ipl2027_season_settings
            ORDER BY id ASC
            LIMIT 1
        """)

        row = cursor.fetchone()

        if row:
            cursor.execute("""
                UPDATE ipl2027_season_settings
                SET season_start_date = %s,
                    season_start_time = %s,
                    season_venue = %s
                WHERE id = %s
            """, (
                data.season_start_date,
                data.season_start_time,
                data.season_venue,
                row[0]
            ))
        else:
            cursor.execute("""
                INSERT INTO ipl2027_season_settings
                (season_start_date, season_start_time, season_venue)
                VALUES (%s, %s, %s)
            """, (
                data.season_start_date,
                data.season_start_time,
                data.season_venue
            ))

        db.commit()

        return {
            "message": "Season settings updated successfully"
        }

    finally:
        cursor.close()
        db.close()