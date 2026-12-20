from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models import (
    Chapter,
    QuestionBank,
    SessionStatus,
    TestQuestion,
    TestSession,
    User,
    UserProgress,
)
from app.schemas.schemas import StartSessionRequest, SubmitTestRequest, SubmitTestResponse
from app.services.progression import find_next_chapter, recalculate_overall_skill

router = APIRouter(prefix="/api/test-sessions", tags=["test-sessions"])


@router.post("/start-or-resume")
def start_or_resume_session(
    payload: StartSessionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    chapter = db.query(Chapter).filter(Chapter.slug == payload.chapter_slug).first()
    if chapter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chapter not found")

    prog = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == current_user.id, UserProgress.chapter_id == chapter.id)
        .first()
    )
    is_unlocked = True if chapter.is_intro else bool(prog and prog.is_unlocked)
    if not is_unlocked:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chapter is locked")

    existing = (
        db.query(TestSession)
        .filter(
            TestSession.user_id == current_user.id,
            TestSession.chapter_id == chapter.id,
            TestSession.status == SessionStatus.IN_PROGRESS,
        )
        .first()
    )
    if existing is not None:
        return {
            "session_id": existing.id,
            "chapter_slug": chapter.slug,
            "status": existing.status.value,
            "current_question_num": existing.current_question_num,
            "total_score": existing.total_score,
        }

    questions = (
        db.query(QuestionBank)
        .filter(QuestionBank.chapter_id == chapter.id)
        .order_by(QuestionBank.order_index)
        .all()
    )
    session = TestSession(
        user_id=current_user.id,
        chapter_id=chapter.id,
        status=SessionStatus.IN_PROGRESS,
        current_question_num=1,
        total_score=0,
        max_score=len(questions) * 10 if questions else 100,
    )
    db.add(session)
    db.flush()

    for idx, q in enumerate(questions, start=1):
        db.add(
            TestQuestion(
                session_id=session.id,
                bank_question_id=q.id,
                question_number=idx,
                topic_tag=q.topic_tag,
                question_text=q.question_text,
            )
        )

    db.commit()
    db.refresh(session)
    return {
        "session_id": session.id,
        "chapter_slug": chapter.slug,
        "status": session.status.value,
        "current_question_num": session.current_question_num,
        "total_score": session.total_score,
    }


@router.post("/{session_id}/submit", response_model=SubmitTestResponse)
def submit_test_session(
    session_id: int,
    payload: SubmitTestRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    session = (
        db.query(TestSession)
        .filter(TestSession.id == session_id, TestSession.user_id == current_user.id)
        .first()
    )
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Test session not found")

    chapter = db.query(Chapter).filter(Chapter.id == session.chapter_id).first()
    bank_questions = (
        db.query(QuestionBank)
        .filter(QuestionBank.chapter_id == session.chapter_id)
        .order_by(QuestionBank.order_index)
        .all()
    )
    if not bank_questions:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No questions configured for chapter")

    correct_count = 0
    for idx, q in enumerate(bank_questions):
        chosen = payload.answers[idx] if idx < len(payload.answers) else -1
        if chosen == q.correct_index:
            correct_count += 1

    score_pct = round((correct_count / len(bank_questions)) * 100, 2)
    now = datetime.now(timezone.utc)

    session.status = SessionStatus.COMPLETED
    session.total_score = correct_count * 10
    session.completed_at = now

    prog = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == current_user.id, UserProgress.chapter_id == chapter.id)
        .first()
    )
    if prog is None:
        prog = UserProgress(user_id=current_user.id, chapter_id=chapter.id, is_unlocked=True)
        db.add(prog)

    prog.is_unlocked = True
    prog.chapter_read = True
    prog.test_completed = True
    prog.best_score_pct = max(prog.best_score_pct or 0.0, score_pct)

    next_ch = find_next_chapter(db, chapter)
    if next_ch is not None:
        next_prog = (
            db.query(UserProgress)
            .filter(UserProgress.user_id == current_user.id, UserProgress.chapter_id == next_ch.id)
            .first()
        )
        if next_prog is None:
            db.add(UserProgress(user_id=current_user.id, chapter_id=next_ch.id, is_unlocked=True))
        else:
            next_prog.is_unlocked = True

    db.flush()
    overall_skill = recalculate_overall_skill(db, current_user)
    db.commit()

    return SubmitTestResponse(
        session_id=session.id,
        score_pct=score_pct,
        correct_count=correct_count,
        total_questions=len(bank_questions),
        next_chapter_slug=next_ch.slug if next_ch else None,
        overall_skill_pct=overall_skill,
        completed_at=now,
    )
