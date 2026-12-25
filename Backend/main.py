from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routers import teams
import os
from routers.matches import router as matches_router
from routers.fan_zone import router as fan_zone_router
from routers import ipl_2027
from routers import comparison_history
from routers import settings
from fastapi.staticfiles import StaticFiles
from pathlib import Path


load_dotenv()

from routers.auth import router as auth_router
from routers.users import router as users_router
from routers.players import router as players_router
from routers.player_stats import router as player_stats_router

app = FastAPI(
    title="IPLX11 API",
    description="IPLX11 Full Stack Application Backend",
    version="1.0.0"
)


UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "IPLX11 Backend is Running!",
        "status": "Success"
    }

app.include_router(auth_router)
app.include_router(users_router, prefix="/users", tags=["Users"])
app.include_router(players_router, prefix="/players", tags=["Players"])
app.include_router(
    player_stats_router,
    prefix="/player-stats",
    tags=["Player Statistics"]
)
app.include_router(teams.router)
app.include_router(matches_router)
app.include_router(fan_zone_router)
app.include_router(ipl_2027.router)
app.include_router(
    comparison_history.router,
    prefix="/comparison-history",
    tags=["Comparison History"]
)
app.include_router(
    settings.router,
    prefix="/settings",
    tags=["Settings"]
)