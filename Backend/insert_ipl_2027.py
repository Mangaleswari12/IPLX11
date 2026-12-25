import json
import os
from database import get_db_connection

# JSON file location
file_path = os.path.join(os.path.dirname(__file__), "ipl2027_data.json")

# Read exported data
with open(file_path, "r", encoding="utf-8") as file:
    data = json.load(file)

connection = get_db_connection()
cursor = connection.cursor()

try:
    # Insert Retained Players
    for team_data in data["retainedPlayers"]:
        team = team_data["team"]

        for index, player in enumerate(team_data["players"], start=1):
            is_overseas = "*" in player
            is_traded = "(T)" in player

            clean_name = player.replace("*", "").replace("(T)", "").strip()

            cursor.execute("""
                INSERT IGNORE INTO ipl2027_retained_players
                (team, player_name, is_overseas, is_traded, sort_order)
                VALUES (%s, %s, %s, %s, %s)
            """, (team, clean_name, is_overseas, is_traded, index))

    # Insert Released Players
    for team_data in data["releasedPlayers"]:
        team = team_data["team"]

        for index, player in enumerate(team_data["players"], start=1):
            is_overseas = "*" in player
            clean_name = player.replace("*", "").strip()

            cursor.execute("""
                INSERT IGNORE INTO ipl2027_released_players
                (team, player_name, is_overseas, sort_order)
                VALUES (%s, %s, %s, %s)
            """, (team, clean_name, is_overseas, index))
          # Insert Player Trades
    cursor.execute("DELETE FROM ipl2027_trades")

    for trade in data["trades"]:
        cursor.execute("""
            INSERT INTO ipl2027_trades
            (player_name, from_team, to_team, trade_date)
            VALUES (%s, %s, %s, STR_TO_DATE(%s, '%d %M %Y'))
        """, (
            trade["player"],
            trade["from"],
            trade["to"],
            trade["date"]
        ))

    # Insert Team Purse
    for team in data["teamPurse"]:
        cursor.execute("""
            INSERT INTO ipl2027_team_purse
            (team, spent, remaining, retained, overseas, slots, overseas_slots)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
            spent = VALUES(spent),
            remaining = VALUES(remaining),
            retained = VALUES(retained),
            overseas = VALUES(overseas),
            slots = VALUES(slots),
            overseas_slots = VALUES(overseas_slots)
        """, (
            team["team"],
            team["spent"],
            team["remaining"],
            team["retained"],
            team["overseas"],
            team["slots"],
            team["overseasSlots"]
        ))

    connection.commit()
    print("IPL 2027 data inserted successfully!")

except Exception as error:
    connection.rollback()
    print("Error:", error)

finally:
    cursor.close()
    connection.close()

