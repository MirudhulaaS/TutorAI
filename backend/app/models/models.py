from datetime import datetime, timezone
import enum

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.db.session import Base


class SessionStatus(str, enum.Enum):
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"


class SourceType(str, enum.Enum):
    CHAPTER_BANK = "chapter_bank"
    LLM_GENERATED = "llm_generated"
    CUSTOM_QUIZ = "custom_quiz"


class MessageSender(str, enum.Enum):
    USER = "USER"
    ASSISTANT = "ASSISTANT"
    SYSTEM = "SYSTEM"


class TurnIntent(str, enum.Enum):
    ANSWER = "ANSWER"
    CLARIFICATION = "CLARIFICATION"
    PROMPT = "PROMPT"
    SYSTEM = "SYSTEM"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(120), nullable=False)
    role = Column(String(32), default="learner", nullable=False)
    overall_skill_pct = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    progress_items = relationship("UserProgress", back_populates="user", cascade="all, delete-orphan")
    test_sessions = relationship("TestSession", back_populates="user", cascade="all, delete-orphan")


class Module(Base):
    __tablename__ = "modules"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(64), unique=True, nullable=False, index=True)
    phase_label = Column(String(64), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    order_index = Column(Integer, nullable=False, index=True)
    weight = Column(Integer, default=1, nullable=False)

    chapters = relationship("Chapter", back_populates="module", cascade="all, delete-orphan")


class Chapter(Base):
    __tablename__ = "chapters"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(64), unique=True, nullable=False, index=True)
    module_id = Column(Integer, ForeignKey("modules.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    summary = Column(Text, nullable=False)
    duration = Column(String(32), default="40 min", nullable=False)
    topics_json = Column(Text, default="[]", nullable=False)
    content_markdown = Column(Text, nullable=False)
    tutor_context = Column(Text, default="", nullable=False)
    order_index = Column(Integer, nullable=False)
    is_intro = Column(Boolean, default=False, nullable=False)

    module = relationship("Module", back_populates="chapters")
    questions = relationship("QuestionBank", back_populates="chapter", cascade="all, delete-orphan")
    progress_items = relationship("UserProgress", back_populates="chapter", cascade="all, delete-orphan")


class QuestionBank(Base):
    __tablename__ = "question_bank"

    id = Column(Integer, primary_key=True, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_tag = Column(String(120), nullable=False)
    difficulty = Column(String(32), default="Medium", nullable=False)
    question_text = Column(Text, nullable=False)
    options_json = Column(Text, default="[]", nullable=False)
    correct_index = Column(Integer, default=0, nullable=False)
    explanation = Column(Text, default="", nullable=False)
    order_index = Column(Integer, default=1, nullable=False)

    chapter = relationship("Chapter", back_populates="questions")


class UserProgress(Base):
    __tablename__ = "user_progress"
    __table_args__ = (UniqueConstraint("user_id", "chapter_id", name="uq_user_chapter_progress"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False, index=True)
    is_unlocked = Column(Boolean, default=False, nullable=False)
    chapter_read = Column(Boolean, default=False, nullable=False)
    test_completed = Column(Boolean, default=False, nullable=False)
    best_score_pct = Column(Float, default=0.0, nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = relationship("User", back_populates="progress_items")
    chapter = relationship("Chapter", back_populates="progress_items")


class TestSession(Base):
    __tablename__ = "test_sessions"
    __test__ = False

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(Enum(SessionStatus), default=SessionStatus.IN_PROGRESS, nullable=False)
    current_question_num = Column(Integer, default=1, nullable=False)
    total_score = Column(Integer, default=0, nullable=False)
    max_score = Column(Integer, default=100, nullable=False)
    module_feedback_json = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    completed_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="test_sessions")
    questions = relationship("TestQuestion", back_populates="session", cascade="all, delete-orphan")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")


class TestQuestion(Base):
    __tablename__ = "test_questions"
    __test__ = False
    __table_args__ = (UniqueConstraint("session_id", "question_number", name="uq_session_question_num"),)

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("test_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    bank_question_id = Column(Integer, ForeignKey("question_bank.id", ondelete="SET NULL"), nullable=True)
    question_number = Column(Integer, nullable=False)
    topic_tag = Column(String(120), nullable=False)
    source_type = Column(Enum(SourceType), default=SourceType.CHAPTER_BANK, nullable=False)
    question_text = Column(Text, nullable=False)
    is_solved = Column(Boolean, default=False, nullable=False)
    attempts_count = Column(Integer, default=0, nullable=False)
    score_awarded = Column(Integer, default=0, nullable=False)

    session = relationship("TestSession", back_populates="questions")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("test_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    question_id = Column(Integer, ForeignKey("test_questions.id", ondelete="SET NULL"), nullable=True)
    sender = Column(Enum(MessageSender), nullable=False)
    turn_intent = Column(Enum(TurnIntent), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    session = relationship("TestSession", back_populates="messages")
