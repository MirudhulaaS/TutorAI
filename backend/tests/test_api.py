import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.session import Base, get_db
from app.main import app
from app.scripts import seed as seed_module


@pytest.fixture(name="client")
def _client_fixture(tmp_path, monkeypatch):
    """Provide an isolated SQLite test database per test run."""
    db_path = tmp_path / "test_tutorai.db"
    engine = create_engine(
        f"sqlite:///{db_path}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    Base.metadata.create_all(bind=engine)

    # Seed the isolated test database
    monkeypatch.setattr(seed_module, "SessionLocal", TestingSessionLocal)
    seed_module.seed()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_admin_login_and_course_flow(client: TestClient):
    # 1. Login as seeded admin/admin
    login_res = client.post("/api/auth/login", json={"username": "admin", "password": "admin"})
    assert login_res.status_code == 200
    data = login_res.json()
    token = data["access_token"]
    assert data["user"]["username"] == "admin"
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Fetch course tree
    tree_res = client.get("/api/course/tree", headers=headers)
    assert tree_res.status_code == 200
    tree = tree_res.json()
    assert len(tree["modules"]) == 5
    assert tree["totalChapters"] == 14
    assert tree["modules"][0]["chapters"][0]["id"] == "ch-1-1"
    assert tree["modules"][0]["chapters"][0]["isUnlocked"] is True

    # 3. Verify ch-1-2 is locked initially
    locked_res = client.get("/api/chapters/ch-1-2", headers=headers)
    assert locked_res.status_code == 403

    # 4. Mark ch-1-1 as read
    read_res = client.post("/api/chapters/ch-1-1/complete-read", headers=headers)
    assert read_res.status_code == 200
    assert read_res.json()["chapter_read"] is True

    # 5. Start test session & submit answers
    start_res = client.post(
        "/api/test-sessions/start-or-resume",
        json={"chapter_slug": "ch-1-1"},
        headers=headers,
    )
    assert start_res.status_code == 200
    session_id = start_res.json()["session_id"]

    submit_res = client.post(
        f"/api/test-sessions/{session_id}/submit",
        json={"answers": [0, 1]},
        headers=headers,
    )
    assert submit_res.status_code == 200
    sub = submit_res.json()
    assert sub["score_pct"] == 100.0
    assert sub["next_chapter_slug"] == "ch-1-2"
    assert sub["overall_skill_pct"] > 0

    # 6. Verify ch-1-2 is now unlocked
    ch2_res = client.get("/api/chapters/ch-1-2", headers=headers)
    assert ch2_res.status_code == 200
    assert ch2_res.json()["chapter"]["isUnlocked"] is True


def test_signup_and_duplicate_rejected(client: TestClient):
    # 1. Signup a new learner
    signup_res = client.post(
        "/api/auth/signup",
        json={
            "full_name": "Ada Lovelace",
            "username": "adalovelace",
            "email": "ada@example.com",
            "password": "securepassword",
        },
    )
    assert signup_res.status_code == 201
    assert signup_res.json()["user"]["username"] == "adalovelace"

    # 2. Duplicate admin username is rejected
    dup_res = client.post(
        "/api/auth/signup",
        json={
            "full_name": "Duplicate Admin",
            "username": "admin",
            "email": "admin@tutorai.local",
            "password": "secret",
        },
    )
    assert dup_res.status_code == 409
