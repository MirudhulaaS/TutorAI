import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models import Chapter, QuestionBank, User, UserProgress
from app.schemas.schemas import ChapterDetailResponse, ChapterOut, QuestionOut
from app.services.progression import compute_chapter_state, find_next_chapter

router = APIRouter(prefix="/api/chapters", tags=["chapters"])


def _get_chapter_or_404(db: Session, chapter_slug: str) -> Chapter:
    chapter = db.query(Chapter).filter(Chapter.slug == chapter_slug).first()
    if chapter is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chapter not found")
    return chapter


@router.get("/{chapter_slug}", response_model=ChapterDetailResponse)
def get_chapter_detail(
    chapter_slug: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    chapter = _get_chapter_or_404(db, chapter_slug)
    prog = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == current_user.id, UserProgress.chapter_id == chapter.id)
        .first()
    )

    is_unlocked = True if chapter.is_intro else bool(prog and prog.is_unlocked)
    if not is_unlocked:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chapter is locked")

    questions = (
        db.query(QuestionBank)
        .filter(QuestionBank.chapter_id == chapter.id)
        .order_by(QuestionBank.order_index)
        .all()
    )
    next_ch = find_next_chapter(db, chapter)

    return ChapterDetailResponse(
        chapter=ChapterOut(
            id=chapter.slug,
            dbId=chapter.id,
            moduleId=chapter.module.slug,
            title=chapter.title,
            summary=chapter.summary,
            duration=chapter.duration,
            topics=json.loads(chapter.topics_json or "[]"),
            orderIndex=chapter.order_index,
            isIntro=chapter.is_intro,
            isUnlocked=is_unlocked,
            chapterRead=bool(prog and prog.chapter_read),
            testCompleted=bool(prog and prog.test_completed),
            bestScorePct=round(prog.best_score_pct, 2) if prog else 0.0,
            state=compute_chapter_state(prog, chapter.is_intro),
        ),
        contentMarkdown=chapter.content_markdown,
        questions=[
            QuestionOut(
                id=q.id,
                topicTag=q.topic_tag,
                difficulty=q.difficulty,
                prompt=q.question_text,
                options=json.loads(q.options_json or "[]"),
                correctIndex=q.correct_index,
                explanation=q.explanation,
            )
            for q in questions
        ],
        nextChapterSlug=next_ch.slug if next_ch else None,
    )


@router.post("/{chapter_slug}/complete-read")
def complete_chapter_read(
    chapter_slug: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    chapter = _get_chapter_or_404(db, chapter_slug)
    prog = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == current_user.id, UserProgress.chapter_id == chapter.id)
        .first()
    )

    if prog is None:
        if not chapter.is_intro:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chapter is locked")
        prog = UserProgress(user_id=current_user.id, chapter_id=chapter.id, is_unlocked=True)
        db.add(prog)
    elif not prog.is_unlocked and not chapter.is_intro:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chapter is locked")

    prog.chapter_read = True
    db.commit()
    return {"status": "ok", "chapter_slug": chapter.slug, "chapter_read": True}
