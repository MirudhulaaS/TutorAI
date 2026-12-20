import json

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models import Chapter, Module, User, UserProgress
from app.schemas.schemas import ChapterOut, CourseTreeResponse, ModuleOut
from app.services.progression import compute_chapter_state

router = APIRouter(prefix="/api/course", tags=["course"])


@router.get("/tree", response_model=CourseTreeResponse)
def get_course_tree(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    modules = db.query(Module).order_by(Module.order_index).all()
    progress_rows = db.query(UserProgress).filter(UserProgress.user_id == current_user.id).all()
    progress_map = {row.chapter_id: row for row in progress_rows}

    module_outs: list[ModuleOut] = []
    completed_total = 0
    chapters_total = 0
    total_weight = 0
    weighted_sum = 0.0

    for mod in modules:
        chapters = (
            db.query(Chapter)
            .filter(Chapter.module_id == mod.id)
            .order_by(Chapter.order_index)
            .all()
        )
        chapter_outs: list[ChapterOut] = []
        mod_completed = 0
        mod_score_sum = 0.0

        for ch in chapters:
            chapters_total += 1
            prog = progress_map.get(ch.id)
            state = compute_chapter_state(prog, ch.is_intro)
            is_unlocked = True if ch.is_intro else bool(prog and prog.is_unlocked)
            chapter_read = bool(prog and prog.chapter_read)
            test_completed = bool(prog and prog.test_completed)
            best_score = round(prog.best_score_pct, 2) if prog else 0.0

            if state == "Completed":
                completed_total += 1
                mod_completed += 1
            mod_score_sum += best_score

            chapter_outs.append(
                ChapterOut(
                    id=ch.slug,
                    dbId=ch.id,
                    moduleId=mod.slug,
                    title=ch.title,
                    summary=ch.summary,
                    duration=ch.duration,
                    topics=json.loads(ch.topics_json or "[]"),
                    orderIndex=ch.order_index,
                    isIntro=ch.is_intro,
                    isUnlocked=is_unlocked,
                    chapterRead=chapter_read,
                    testCompleted=test_completed,
                    bestScorePct=best_score,
                    state=state,
                )
            )

        mod_avg = round(mod_score_sum / len(chapters), 2) if chapters else 0.0
        total_weight += mod.weight
        weighted_sum += mod_avg * mod.weight

        module_outs.append(
            ModuleOut(
                id=mod.slug,
                phaseLabel=mod.phase_label,
                title=mod.title,
                description=mod.description,
                orderIndex=mod.order_index,
                weight=mod.weight,
                completedCount=mod_completed,
                totalCount=len(chapters),
                moduleScorePct=mod_avg,
                chapters=chapter_outs,
            )
        )

    overall_skill = round(weighted_sum / total_weight, 2) if total_weight > 0 else 0.0
    return CourseTreeResponse(
        overallSkillPct=overall_skill,
        completedChapters=completed_total,
        totalChapters=chapters_total,
        modules=module_outs,
    )
