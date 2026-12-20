# Interactive DSA Learning Web App with AI Tutor

**Technical specification** · Based on v1.4 · Status: Draft

## 1. Overview

A guided Data Structures and Algorithms (DSA) learning app with sequential progression. Each chapter pairs lesson content with a Claude-powered tutor that runs a 10-question mastery test.

### Goals
- Lock later chapters and modules until the current chapter is read and its test completed.
- Ask one question at a time, with retries until correct and attempt-based scoring.
- Handle clarifying questions without penalty.
- Resume tests after a tab close or break.
- Feed Claude scoped chapter context, with no raw file dumps or fine-tuning.
- Give module-level feedback and an overall skill percentage.
- Deploy with Docker on AWS.

## 2. Architecture

| Layer | Technology | Role |
|---|---|---|
| Frontend | AngularJS | Login, course index, reader, test chat |
| Backend | Python, FastAPI | REST APIs, auth, progression, test state machine |
| ORM and migrations | SQLAlchemy, Alembic | Schema and versioned migrations |
| Database | PostgreSQL | Curriculum, progress, sessions, messages, feedback |
| Cache | Redis | Session state, locks, course tree, rate limiting |
| LLM | Claude API | Intent classification, evaluation, hints, feedback |
| Storage (optional) | Amazon S3 | Reference PDFs, Phase 2 diagrams |
| Deployment | Docker, AWS | Containers and managed services |

```mermaid
flowchart LR
    UI[AngularJS] -->|HTTPS + token| API[FastAPI]
    API --> DB[(PostgreSQL)]
    API --> R[(Redis)]
    API --> LLM[Claude API]
    API -.-> S3[(S3, optional)]
```

## 3. Functional requirements

### 3.1 Authentication
- Credentials are checked against PostgreSQL; the backend issues a token (for example JWT access/refresh).
- Unauthenticated users are redirected to Login.

### 3.2 Progression
- Hierarchy: Course → Modules → Chapters/Sub-modules, with an introductory section.
- Only the first item is unlocked initially.
- A chapter is complete only when it is read **and** its test is completed.
- Completing all required chapters in a module unlocks the next module.
- UI states: `Locked`, `In Progress`, `Test Pending`, `Completed`.

### 3.3 Test mode
- **Take Test** opens a chat view without the lesson text.
- **Resume Test** restores history, question number and attempt state.

### 3.4 Question loop

| Turn | Behaviour | Counts as attempt |
|---|---|---|
| Clarification | Answer without revealing the solution; stay on the question | No |
| Incorrect or incomplete answer | Give a targeted hint; stay on the question | Yes |
| Correct answer | Award points; move to the next question | Yes, once |
| Solution request or off-topic | Decline and redirect | No (see open questions) |

- Points reduce with attempts (1st: full, 2nd: partial, 3rd and later: reduced), configurable server-side.
- The backend, not the model, controls attempt counts, scoring and advancement.

### 3.5 Pause and resume
- Every message, attempt, score and question index is saved to PostgreSQL and synced to Redis.
- An interrupted session stays `IN_PROGRESS`.

### 3.6 Feedback and skill score
- After 10 questions, Claude reports strengths, weak concepts and revision steps.
- Overall skill percentage comes from weighted test scores and completion progress.

## 4. Scope

**Phase 1 (MVP):** text and Markdown chat, scoped context, 10-question loop, scoring, resume, unlock gating, feedback, skill score, Docker and AWS deployment.

**Phase 2:** diagrams and flowcharts, interactive components, quiz generator, and optional retrieval (`pgvector` + `tsvector`) if reference data outgrows direct context injection.

## 5. Data model

| Table | Columns |
|---|---|
| `users` | id, email, password_hash, full_name, overall_skill_pct, created_at |
| `modules` | id, title, description, order_index, weight |
| `chapters` | id, module_id, title, content_markdown, tutor_context, order_index, is_intro |
| `reference_documents` (optional) | id, chapter_id, title, s3_key, content_hash, created_at |
| `question_bank` | id, chapter_id, topic_tag, difficulty, question_text, expected_concepts, order_index |
| `user_progress` | id, user_id, chapter_id, is_unlocked, chapter_read, test_completed, best_score_pct, updated_at |
| `test_sessions` | id, user_id, chapter_id, status, current_question_num, total_score, max_score, module_feedback_json, created_at, updated_at, completed_at |
| `test_questions` | id, session_id, bank_question_id, question_number, topic_tag, source_type, question_text, expected_concepts, is_solved, attempts_count, weak_concept, score_awarded |
| `chat_messages` | id, session_id, question_id, sender, turn_intent, message_type, content, metadata_json, created_at |

**Enums**
- `status`: `IN_PROGRESS`, `COMPLETED`
- `source_type`: `chapter_bank`, `llm_generated`, `custom_quiz`
- `sender`: `USER`, `ASSISTANT`, `SYSTEM`
- `turn_intent`: `ANSWER`, `CLARIFICATION`, `PROMPT`, `SYSTEM`
- `message_type`: `text`, `diagram`, `interactive`

## 6. Content and context

### 6.1 Ingestion
- Convert source material to clean Markdown; optionally archive PDFs in S3.
- Each chapter has `content_markdown` (for learners) and `tutor_context` (about 250–600 words, for Claude).
- Seed tagged questions so each test covers every sub-topic.

### 6.2 Per-turn context
1. System prompt: persona, grading and intent rules, output schema.
2. Chapter title, topic tag, tutor context, expected concepts.
3. Current question and attempt count.
4. Last 4–6 messages plus the new message.

The end-of-test report uses only the 10 question summaries, not chat logs.

## 7. API and caching

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/login` | Log in and issue a token |
| `GET /api/course/tree` | Modules, chapters, unlock states, feedback, skill score |
| `POST /api/chapters/{chapter_id}/complete-read` | Mark chapter read |
| `POST /api/test-sessions/start-or-resume` | Start or return a session |
| `POST /api/test-sessions/{session_id}/answer` | Process an answer or clarification |
| `POST /api/test-sessions/{session_id}/complete` | Generate feedback, unlock, recalculate score |

**Redis**
- Session state with a 24–72 hour TTL, falling back to PostgreSQL on a miss.
- Short-lived `session:{id}:lock` against double submission.
- Short-TTL caching of course tree and tutor context, invalidated on progress changes.

## 8. Claude integration

- A `TutorService` module provides `evaluate_turn` and `generate_module_feedback`.
- Structured output:

```json
{
  "intent": "ANSWER",
  "is_correct": false,
  "assistant_message": "Think about what happens when the array is empty.",
  "weak_concept": "edge cases"
}
```

- `intent` is `ANSWER` or `CLARIFICATION`; `weak_concept` may be null.
- Save the user message before calling Claude.
- Handle timeouts and retries without corrupting session state.

## 9. Deployment

**Docker:** backend (Uvicorn/Gunicorn, Alembic migrations), frontend (for example Nginx, proxying `/api`), and Docker Compose with PostgreSQL and Redis for local development.

**AWS:** ECR, ECS Fargate or EC2, ALB with HTTPS, RDS and ElastiCache in private subnets, S3, and Secrets Manager or SSM for keys and connection strings.

## 10. Edge cases

- Redis locks and transactional checks prevent duplicate submissions.
- Clarifications never add an attempt, advance the question or reveal the solution.
- Page refresh restores state from the backend.

## 11. Open questions

- **Off-topic turns:** the output schema has only two intents. How are solution requests and off-topic messages classified? This draft assumes they do not count.
- **Attempt counting:** the source flags a possible double increment. This draft counts each answer once.
- **Test level:** sessions link to a chapter, but feedback is described per module. Which is intended?
- **Scoring values:** points per attempt and the skill percentage formula are not defined.
- **Milestones:** not included here. The source PDF lists this section, but its text is missing from the export.
- **Non-functional requirements:** the PDF cuts off in this section, so more items may exist.
