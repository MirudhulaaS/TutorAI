from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models import Chapter, User, UserProgress
from app.schemas.schemas import LoginRequest, SignupRequest, TokenResponse, UserOut

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_to_out(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        username=user.username,
        email=user.email,
        fullName=user.full_name,
        role=user.role,
        overallSkillPct=round(user.overall_skill_pct, 2),
    )


def _init_intro_progress(db: Session, user_id: int) -> None:
    intro = db.query(Chapter).filter(Chapter.is_intro.is_(True)).order_by(Chapter.order_index).first()
    if intro is None:
        intro = db.query(Chapter).order_by(Chapter.order_index).first()
    if intro is not None:
        db.add(
            UserProgress(
                user_id=user_id,
                chapter_id=intro.id,
                is_unlocked=True,
                chapter_read=False,
                test_completed=False,
                best_score_pct=0.0,
            )
        )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    identifier = (payload.username or payload.email or "").strip().lower()
    if not identifier:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username or email is required")

    user = (
        db.query(User)
        .filter(or_(User.username == identifier, User.email == identifier))
        .first()
    )
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")

    token = create_access_token(str(user.id), {"username": user.username, "role": user.role})
    return TokenResponse(access_token=token, user=_user_to_out(user))


@router.post("/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    username = payload.username.strip().lower()
    email = payload.email.strip().lower()

    existing = db.query(User).filter(or_(User.username == username, User.email == email)).first()
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username or email already registered")

    user = User(
        username=username,
        email=email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        role="learner",
        overall_skill_pct=0.0,
    )
    db.add(user)
    db.flush()
    _init_intro_progress(db, user.id)
    db.commit()
    db.refresh(user)

    token = create_access_token(str(user.id), {"username": user.username, "role": user.role})
    return TokenResponse(access_token=token, user=_user_to_out(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return _user_to_out(current_user)
