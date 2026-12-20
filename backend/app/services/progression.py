from sqlalchemy.orm import Session

from app.models import Chapter, Module, User, UserProgress


def compute_chapter_state(progress: UserProgress | None, is_intro: bool) -> str:
    if progress is None:
        return "In Progress" if is_intro else "Locked"
    if not progress.is_unlocked and not is_intro:
        return "Locked"
    if not progress.chapter_read:
        return "In Progress"
    if not progress.test_completed:
        return "Test Pending"
    return "Completed"


def recalculate_overall_skill(db: Session, user: User) -> float:
    modules = db.query(Module).order_by(Module.order_index).all()
    progress_rows = db.query(UserProgress).filter(UserProgress.user_id == user.id).all()
    progress_by_chapter = {p.chapter_id: p for p in progress_rows}

    total_weight = 0
    weighted_sum = 0.0

    for mod in modules:
        chapters = db.query(Chapter).filter(Chapter.module_id == mod.id).all()
        if not chapters:
            continue
        mod_avg = sum(
            (progress_by_chapter[ch.id].best_score_pct if ch.id in progress_by_chapter else 0.0)
            for ch in chapters
        ) / len(chapters)
        total_weight += mod.weight
        weighted_sum += mod_avg * mod.weight

    overall = round(weighted_sum / total_weight, 2) if total_weight > 0 else 0.0
    user.overall_skill_pct = overall
    db.add(user)
    return overall


def find_next_chapter(db: Session, current_chapter: Chapter) -> Chapter | None:
    ordered = (
        db.query(Chapter)
        .join(Module, Chapter.module_id == Module.id)
        .order_by(Module.order_index, Chapter.order_index)
        .all()
    )
    for idx, ch in enumerate(ordered):
        if ch.id == current_chapter.id and idx + 1 < len(ordered):
            return ordered[idx + 1]
    return None
