from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: str = Field(min_length=1)


class SignupRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    username: str = Field(min_length=2, max_length=64)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=4, max_length=128)


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    fullName: str
    role: str
    overallSkillPct: float


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ChapterOut(BaseModel):
    id: str
    dbId: int
    moduleId: str
    title: str
    summary: str
    duration: str
    topics: list[str]
    orderIndex: int
    isIntro: bool
    isUnlocked: bool
    chapterRead: bool
    testCompleted: bool
    bestScorePct: float
    state: str


class ModuleOut(BaseModel):
    id: str
    phaseLabel: str
    title: str
    description: str
    orderIndex: int
    weight: int
    completedCount: int
    totalCount: int
    moduleScorePct: float
    chapters: list[ChapterOut]


class CourseTreeResponse(BaseModel):
    overallSkillPct: float
    completedChapters: int
    totalChapters: int
    modules: list[ModuleOut]


class QuestionOut(BaseModel):
    id: int
    topicTag: str
    difficulty: str
    prompt: str
    options: list[str]
    correctIndex: int
    explanation: str


class ChapterDetailResponse(BaseModel):
    chapter: ChapterOut
    contentMarkdown: str
    questions: list[QuestionOut]
    nextChapterSlug: Optional[str] = None


class StartSessionRequest(BaseModel):
    chapter_slug: str


class SubmitTestRequest(BaseModel):
    answers: list[int]


class SubmitTestResponse(BaseModel):
    session_id: int
    score_pct: float
    correct_count: int
    total_questions: int
    next_chapter_slug: Optional[str] = None
    overall_skill_pct: float
    completed_at: datetime
