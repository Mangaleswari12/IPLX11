from database import get_db_connection

try:
    db = get_db_connection()
    print("Database Connected Successfully!")
    db.close()

except Exception as e:
    print("Database Connection Failed:", e)