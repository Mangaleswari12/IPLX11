from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from database import get_db_connection
from routers.users import get_authenticated_user

router = APIRouter(prefix="/fan-zone", tags=["Fan Zone"])


# REQUEST MODELS

class VoteRequest(BaseModel):
    user_id: int
    player_name: str


class QuizRequest(BaseModel):
    user_id: int
    score: int = Field(ge=0, le=5)


class MessageRequest(BaseModel):
    user_id: int
    message: str = Field(min_length=1, max_length=250)


PLAYERS = [
    "MS Dhoni",
    "Virat Kohli",
    "Rohit Sharma",
    "AB de Villiers"
]


# 1. GET POLL RESULTS

@router.get("/poll")
def get_poll(
    user_id: int,
    current_user: dict = Depends(get_authenticated_user)
):
    if current_user["id"] != user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT player_name, COUNT(*) AS votes
            FROM fan_votes
            GROUP BY player_name
        """)

        results = cursor.fetchall()

        vote_counts = {player: 0 for player in PLAYERS}

        for row in results:
            vote_counts[row["player_name"]] = row["votes"]

        cursor.execute("""
            SELECT player_name
            FROM fan_votes
            WHERE user_id = %s
        """, (user_id,))

        user_vote = cursor.fetchone()

        total_votes = sum(vote_counts.values())

        return {
            "vote_counts": vote_counts,
            "total_votes": total_votes,
            "voted": user_vote is not None,
            "selected_player": user_vote["player_name"] if user_vote else None
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# 2. SUBMIT VOTE

@router.post("/vote")
def submit_vote(
    request: VoteRequest,
    current_user: dict = Depends(get_authenticated_user)
):
    if current_user["id"] != request.user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    if request.player_name not in PLAYERS:
        raise HTTPException(status_code=400, detail="Invalid Player!")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM users WHERE id = %s",
            (request.user_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="User Not Found!")

        cursor.execute("""
            INSERT INTO fan_votes (user_id, player_name)
            VALUES (%s, %s)
        """, (request.user_id, request.player_name))

        connection.commit()

        return {"message": "Vote Submitted Successfully!"}

    except HTTPException:
        raise

    except Exception as e:
        if connection:
            connection.rollback()

        if "Duplicate entry" in str(e):
            raise HTTPException(
                status_code=409,
                detail="You have already voted!"
            )

        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# 3. SAVE QUIZ SCORE

@router.post("/leaderboard")
def save_quiz_score(
    request: QuizRequest,
    current_user: dict = Depends(get_authenticated_user)
):
    if current_user["id"] != request.user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM users WHERE id = %s",
            (request.user_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="User Not Found!")

        cursor.execute("""
            INSERT INTO fan_leaderboard
            (user_id, score, total_questions)
            VALUES (%s, %s, 5)
        """, (request.user_id, request.score))

        connection.commit()

        return {"message": "Quiz Score Saved Successfully!"}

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


# 4. GET LEADERBOARD (PUBLIC)

@router.get("/leaderboard")
def get_leaderboard():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                fl.id,
                u.name,
                u.username,
                fl.score,
                fl.total_questions,
                DATE_FORMAT(fl.completed_at, '%d %b %Y') AS date
            FROM fan_leaderboard fl
            JOIN users u ON fl.user_id = u.id
            ORDER BY fl.score DESC, fl.completed_at ASC
            LIMIT 10
        """)

        leaderboard = cursor.fetchall()

        return {"leaderboard": leaderboard}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# 5. POST FAN MESSAGE

@router.post("/messages")
def post_message(
    request: MessageRequest,
    current_user: dict = Depends(get_authenticated_user)
):
    if current_user["id"] != request.user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    connection = None
    cursor = None

    message = request.message.strip()

    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty!")

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM users WHERE id = %s",
            (request.user_id,)
        )

        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="User Not Found!")

        cursor.execute("""
            INSERT INTO fan_messages (user_id, message)
            VALUES (%s, %s)
        """, (request.user_id, message))

        connection.commit()

        return {"message": "Fan Message Posted Successfully!"}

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


# 6. GET FAN MESSAGES (PUBLIC)

@router.get("/messages")
def get_messages():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                fm.id,
                u.name,
                u.username,
                fm.message,
                DATE_FORMAT(fm.created_at, '%d %b %Y') AS date
            FROM fan_messages fm
            JOIN users u ON fm.user_id = u.id
            ORDER BY fm.created_at DESC
            LIMIT 30
        """)

        messages = cursor.fetchall()

        return {"messages": messages}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()