import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# On Vercel serverless, the deployment filesystem is read-only except /tmp.
# Default to /tmp/tutorai.db if no external DATABASE_URL (e.g. Postgres) is configured.
if os.environ.get("VERCEL") and not os.environ.get("DATABASE_URL"):
    os.environ["DATABASE_URL"] = "sqlite:////tmp/tutorai.db"

from app.db.session import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Module  # noqa: E402
from app.scripts.seed import seed  # noqa: E402


def _ensure_initialized() -> None:
    """Create tables and seed course data if the database is empty."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        has_modules = db.query(Module.id).first() is not None
    finally:
        db.close()
    if not has_modules:
        seed()


_ensure_initialized()
