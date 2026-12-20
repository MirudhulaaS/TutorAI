from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, chapters, course, health, test_sessions
from app.core.config import settings

app = FastAPI(title=settings.app_name, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(course.router)
app.include_router(chapters.router)
app.include_router(test_sessions.router)
