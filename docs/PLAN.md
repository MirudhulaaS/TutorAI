# Implementation Plan: Interactive DSA Learning Web App with AI Tutor

**Source specification:** [DSA Tutor Spec.md](file:///Users/mirudhulaasanthi/miru/DSA%20Tutor/DSA%20Tutor%20Spec.md) (v1.4 Draft)

---

## 1. Objective & Scope

Build a guided Data Structures and Algorithms (DSA) learning web application with sequential chapter/module progression and a Claude-powered AI tutor that administers a 10-question mastery test per chapter.

### Phase 1 (MVP) Scope
- **Frontend:** AngularJS SPA (Login, Course Index, Markdown Chapter Reader, Test Chat).
- **Backend:** Python + FastAPI REST API, SQLAlchemy + Alembic migrations, server-side test state machine.
- **Data & Cache:** PostgreSQL (curriculum, progress, sessions, messages, feedback) and Redis (session state, distributed locks, course tree/context cache, rate limiting).
- **AI Tutor:** Claude API (`TutorService`) with scoped chapter context, intent classification, attempt-based hints, and end-of-test feedback.
- **Deployment:** Docker & Docker Compose (local dev) and AWS (ECR, ECS Fargate/EC2, ALB, RDS, ElastiCache, Secrets Manager/SSM, optional S3).

### Phase 2 (Post-MVP)
- Diagrams/flowcharts (`message_type: diagram`) and interactive UI components (`message_type: interactive`).
- Dynamic quiz generation (`llm_generated`, `custom_quiz`).
- Hybrid retrieval (`pgvector` + `tsvector`) if reference material outgrows direct `tutor_context` injection.

---

## 2. Pre-Implementation Decisions (Open Questions from Spec §11)

Resolve and lock these decisions before starting Milestone 3/4:

| Topic | Spec Gap | Recommended Default for MVP |
|---|---|---|
| **Off-topic & solution requests** | Output schema only lists `ANSWER` and `CLARIFICATION`. | Either extend `intent` to `ANSWER \| CLARIFICATION \| OFF_TOPIC` or classify off-topic/solution requests as `CLARIFICATION` with a polite refusal prompt; **never** increment `attempts_count` or advance the question. |
| **Attempt counting** | Potential double-increment noted in source PDF. | Count each `ANSWER` turn **once** (including the final correct `ANSWER`). Clarifications never increment. |
| **Test level vs. feedback** | `test_sessions` link to `chapter_id`, while feedback is called "module feedback". | Run 10-question tests per **chapter** (`chapters.id`). Generate feedback at the end of each chapter test, and aggregate chapter scores/weaknesses at the module level in `GET /api/course/tree`. |
| **Scoring & skill % formula** | Exact points and skill formula undefined. | Configurable server-side map: 1st attempt = `10` pts, 2nd = `7` pts, 3rd+ = `4` pts (`max_score = 100` for 10 questions). `overall_skill_pct` = weighted average of `best_score_pct` across modules using `modules.weight` (uncompleted chapters count as `0`). |
| **Non-functional requirements** | Cut off in source PDF. | Set explicit targets: bcrypt/argon2 password hashing, JWT access/refresh expiry, Redis rate limiting on `/answer`, 15–30s Claude API timeout with 1–2 retries, structured JSON logging. |

---

## 3. Proposed Repository Structure

```text
DSA Tutor/
├── DSA Tutor Spec.md
├── PLAN.md
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml (or requirements.txt)
│   ├── alembic.ini
│   ├── alembic/
│   │   └── versions/
│   └── app/
│       ├── main.py
│       ├── core/           # config, security (JWT/hashing), redis client, logging
│       ├── models/             # SQLAlchemy base, session, models
│       ├── schemas/        # Pydantic request/response & Claude output schemas
│       ├── api/            # routers: auth, course, chapters, test_sessions, health
│       ├── services/       # TutorService (Claude), progression, scoring, cache
│       └── scripts/        # content ingestion & DB seeders
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf          # serves AngularJS static files + proxies /api
│   └── src/
│       ├── index.html
│       ├── app.module.js
│       ├── app.routes.js
│       ├── services/       # auth, api, token interceptor
│       └── views/          # login, course-index, chapter-reader, test-chat
└── content/                # source Markdown chapters, tutor_context, question banks
```

---

## 4. Implementation Milestones

### Milestone 1: Project Scaffolding, Infrastructure & Data Model
**Goal:** Runnable local stack with PostgreSQL, Redis, FastAPI, and versioned database schema.

1. **Local Dev Environment:**
   - Create `docker-compose.yml` with `postgres`, `redis`, `backend` (Uvicorn reload), and `frontend` (Nginx).
   - Create `.env.example` for DB URL, Redis URL, `ANTHROPIC_API_KEY`, JWT secret/expiry, and scoring config.
2. **Database Models & Migrations (`SQLAlchemy` + `Alembic`):**
   - Implement PostgreSQL enums: `status` (`IN_PROGRESS`, `COMPLETED`), `source_type` (`chapter_bank`, `llm_generated`, `custom_quiz`), `sender` (`USER`, `ASSISTANT`, `SYSTEM`), `turn_intent` (`ANSWER`, `CLARIFICATION`, `PROMPT`, `SYSTEM`), `message_type` (`text`, `diagram`, `interactive`).
   - Implement all 9 tables from Spec §5:
     - `users`, `modules`, `chapters`, `reference_documents` (optional), `question_bank`, `user_progress`, `test_sessions`, `test_questions`, `chat_messages`.
   - Add appropriate foreign keys, unique constraints (e.g., `(user_id, chapter_id)` on `user_progress`, `(session_id, question_number)` on `test_questions`), and indexes.
   - Generate and verify the initial Alembic migration.
3. **Health Check:**
   - Implement `GET /health` checking PostgreSQL and Redis connectivity.

---

### Milestone 2: Content Ingestion & Curriculum Seeding
**Goal:** Populate the database with structured modules, chapters, scoped tutor contexts, and tagged questions.

1. **Content Format & Ingestion Script (`backend/app/scripts/`):**
   - Define a clean Markdown/YAML format for chapters containing `content_markdown` (learner-facing) and `tutor_context` (250–600 words for Claude).
   - Build an idempotent CLI seeder to upsert `modules`, `chapters`, and `question_bank` (with `topic_tag`, `difficulty`, `expected_concepts`, `order_index` ensuring sub-topic coverage).
   - Optional: Upload source reference PDFs to S3 and record `s3_key` + `content_hash` in `reference_documents`.
2. **Initial User & Unlock State:**
   - Seed a test/demo learner account and ensure the first introductory chapter (`is_intro = true` or lowest `order_index`) is initialized with `is_unlocked = true` for new users.

---

### Milestone 3: Authentication & Sequential Progression Engine
**Goal:** Secure user login, course tree API, and chapter/module unlock gating with Redis caching.

1. **Authentication (`POST /api/auth/login`):**
   - Verify email/password against `users.password_hash` (bcrypt/argon2).
   - Issue JWT access (and optional refresh) tokens; implement FastAPI `get_current_user` dependency.
2. **Course Tree & UI States (`GET /api/course/tree`):**
   - Return ordered `modules` and `chapters`, `overall_skill_pct`, and module-level feedback summaries.
   - Compute UI state per chapter:
     - `Locked`: `is_unlocked == false`
     - `In Progress`: `is_unlocked == true` and `chapter_read == false`
     - `Test Pending`: `chapter_read == true` and `test_completed == false`
     - `Completed`: `chapter_read == true` and `test_completed == true`
   - Cache course tree per user in Redis (short TTL) and invalidate on progress changes.
3. **Chapter Read Completion (`POST /api/chapters/{chapter_id}/complete-read`):**
   - Verify chapter is unlocked for the user.
   - Set `user_progress.chapter_read = true` and invalidate course tree cache.

---

### Milestone 4: Claude `TutorService` & Test State Machine
**Goal:** Full 10-question mastery test loop with strict server-side control, pause/resume, and end-of-test feedback.

1. **`TutorService` (`backend/app/services/tutor_service.py`):**
   - Implement `evaluate_turn`:
     - Assemble scoped per-turn context (Spec §6.2):
       1. System prompt (persona, grading/intent rules, strict JSON output schema).
       2. Chapter title, current `topic_tag`, `tutor_context` (cached in Redis), `expected_concepts`.
       3. Current question text and `attempts_count`.
       4. Last 4–6 `chat_messages` plus the new user message.
     - Parse and validate structured JSON (`intent`, `is_correct`, `assistant_message`, `weak_concept`).
     - Configure timeouts, retries, and fallback error handling so failed LLM calls never corrupt session state.
   - Implement `generate_module_feedback`:
     - Pass **only** the 10 `test_questions` summaries (`topic_tag`, `attempts_count`, `weak_concept`, `score_awarded`) — no raw chat logs.
     - Return structured JSON (strengths, weak concepts, revision steps).
2. **Start or Resume Session (`POST /api/test-sessions/start-or-resume`):**
   - Verify chapter is unlocked and `chapter_read == true`.
   - If an `IN_PROGRESS` session exists (check Redis first with 24–72h TTL, fallback to PostgreSQL), return session state, current question, and chat history.
   - Otherwise, create a new `test_sessions` row, select 10 `question_bank` items covering chapter sub-topics into `test_questions`, log initial `PROMPT` message, and sync to Redis.
3. **Process Answer / Clarification (`POST /api/test-sessions/{session_id}/answer`):**
   - Acquire short-lived Redis lock `session:{id}:lock` to prevent concurrent/double submissions; apply rate limiting.
   - Save the user message to `chat_messages` **before** calling Claude.
   - Call `TutorService.evaluate_turn`.
   - Apply server-side state machine transitions in a DB transaction:
     - `CLARIFICATION` (or off-topic): Save assistant reply (`turn_intent=CLARIFICATION`), do **not** increment `attempts_count` or advance `current_question_num`.
     - `ANSWER` + `is_correct == false`: Increment `attempts_count`, store `weak_concept` if provided, save targeted hint, stay on current question.
     - `ANSWER` + `is_correct == true`: Increment `attempts_count`, compute attempt-based `score_awarded`, mark `is_solved = true`, increment `total_score`, advance `current_question_num` (or mark ready for completion after Q10).
   - Sync updated state to Redis and release lock.
4. **Complete Session (`POST /api/test-sessions/{session_id}/complete`):**
   - Verify all 10 questions are solved.
   - Call `TutorService.generate_module_feedback` and save `module_feedback_json`.
   - Mark session `COMPLETED` (`completed_at`), update `user_progress.test_completed = true` and `best_score_pct`.
   - Run unlock logic: unlock next chapter in module, or next module if all required chapters in current module are complete.
   - Recalculate `users.overall_skill_pct` and invalidate Redis caches.

---

### Milestone 5: AngularJS Frontend
**Goal:** Complete learner UI for authentication, course navigation, reading, and interactive testing.

1. **App Shell & Auth:**
   - Configure AngularJS routing (`ngRoute` or `ui-router`), `$http` interceptor to attach JWT token and redirect to `/login` on `401`.
   - Build Login view.
2. **Course Index View:**
   - Render Module → Chapter hierarchy with `Locked`, `In Progress`, `Test Pending`, `Completed` states.
   - Display `overall_skill_pct`, chapter `best_score_pct`, and module-level feedback.
3. **Chapter Reader View:**
   - Render `content_markdown` safely as HTML.
   - Provide "Mark as Read" action (`complete-read`) and "Take Test" / "Resume Test" button.
4. **Test Chat View:**
   - Hide lesson text during test mode.
   - Show question progress (`Question X of 10`), current score, and scrollable chat history.
   - Disable submit button while request is in flight (prevents duplicate submissions on UI side).
   - Restore full state on page refresh via `start-or-resume`.
   - Display end-of-test feedback (strengths, weak concepts, revision steps) upon completion.

---

### Milestone 6: Testing & Verification
**Goal:** Automated confidence across state transitions, concurrency, LLM integration, and UI flow.

1. **Backend Unit Tests (`pytest`):**
   - Attempt-based scoring calculations and `overall_skill_pct` weighting.
   - Unlock gating (chapter-to-chapter, module-to-module, intro chapter).
   - Test state machine transitions (clarification vs. wrong answer vs. correct answer).
   - `TutorService` prompt construction, JSON parsing, and timeout/retry behavior (mocked Claude API).
2. **Backend Integration Tests:**
   - Full API flow against test PostgreSQL & Redis.
   - Concurrency test verifying `session:{id}:lock` blocks duplicate simultaneous `/answer` calls.
   - Pause/resume test verifying Redis miss falls back cleanly to PostgreSQL.
3. **End-to-End Smoke Test:**
   - Login → read chapter → start test → submit clarification + wrong answer + right answer → refresh mid-test → complete Q10 → verify feedback and next chapter unlock.

---

### Milestone 7: Docker & AWS Deployment
**Goal:** Production-ready containers and AWS infrastructure.

1. **Production Dockerfiles:**
   - Backend: multi-stage Python image running Alembic migrations + Gunicorn/Uvicorn workers.
   - Frontend: Nginx image serving AngularJS assets and proxying `/api` to backend.
2. **AWS Infrastructure:**
   - Push images to **Amazon ECR**.
   - Deploy services on **ECS Fargate** (or EC2) behind an **ALB** with HTTPS (ACM certificate).
   - Provision **RDS PostgreSQL** and **ElastiCache Redis** in private subnets with security groups restricted to app tasks.
   - Store `ANTHROPIC_API_KEY`, DB credentials, and JWT secrets in **AWS Secrets Manager** or **SSM Parameter Store**.
   - Optional: Provision **S3** bucket for reference PDFs/Phase 2 diagrams with least-privilege IAM task role.
3. **Operational Readiness:**
   - Configure CloudWatch logs, ALB health checks (`/health`), and basic alarms on 5xx errors and RDS/Redis utilization.
