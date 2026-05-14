# SkillLink — Backend (Developer Guide)

This README documents the SkillLink backend service: purpose, architecture, how to run it locally, and a directory-by-directory explanation of the Python modules and scripts found in the repository. It aims to be a developer-oriented, searchable index so you can quickly find where behaviors live and how pieces connect.

Contents
- Overview
- Tech stack & external services
- Run & development notes
- High-level architecture
- Directory map: per-file responsibilities (detailed)
- Next steps / recommendations

---

## Overview

SkillLink is a job/program recommendation and candidate management backend implemented with FastAPI, SQLAlchemy, and Alembic migrations. It exposes REST endpoints for authentication, user/profile management, job/program listings, recommendations, resume parsing, and a chatbot. Storage of uploaded assets (avatars, program flyers, resumes, videos) is delegated to Supabase Storage.

This README documents the Python files in the repository and explains their responsibilities, keys flows, and integration points.

## Tech stack & external services

- Python 3.10+ (project uses type hints and modern FastAPI idioms)
- FastAPI for HTTP API
- SQLAlchemy (v1.x / v2 style) for ORM models and DB sessions
- Alembic for DB migrations (folder `alembic/`) 
- Supabase (Postgres + Storage) for persistent DB and object storage
- Axios + Next.js frontend (separate repo/folder) interacts with this API
- Optional LLM provider (currently Groq) for enhanced chatbot/LLM features

Environment variables (examples in deploy command):
- `DATABASE_URL` - Postgres connection
- `JWT_SECRET`, `JWT_ALG`, `ACCESS_TOKEN_EXPIRE_MINUTES` - auth
- `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_*_BUCKET` - storage buckets
- `PUBLIC_API_URL` - base URL for client-facing links
- Chatbot LLM flags and keys (e.g., `CHATBOT_USE_LLM`, `GROQ_API_KEY`)

## Run & development notes

1. Create a Python virtual environment and install dependencies (see `requirements.txt`).
2. Set environment variables (copy from the project's deploy command or local `.env`).
3. Run alembic migrations to ensure DB schema matches models.
4. Start the FastAPI app (uvicorn) or run via the project's `app/main.py` entrypoint.

Typical dev commands:
```bash
python -m venv .venv
source .venv/bin/activate    # or Windows equivalent
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API base URL defaults to `http://127.0.0.1:8000` in the frontend dev environment; the Next.js app uses `NEXT_PUBLIC_API_BASE_URL` to point to this API.

---

## High-level architecture

- `app/main.py` — FastAPI app initialization and router mounting.
- `app/api/routes/*` — HTTP route definitions; each file maps endpoints to service/repo logic.
- `app/services/*` — Business logic layer. Services orchestrate repositories, models, external APIs (Supabase) and perform non-trivial domain logic (recommendations, resume parsing, chatbot orchestration).
- `app/repositories/*` — Data access layer encapsulating SQLAlchemy queries and simple CRUD operations.
- `app/models/*` — SQLAlchemy model definitions that map to database tables and represent domain entities.
- `app/schemas/*` — Pydantic schemas for request/response validation and serialization.
- `app/core/*` — configuration, database session helpers, auth and security helpers, and Supabase integration utilities.
- `app/ml/*` — machine-learning and NLP utilities: vectorizers, similarity, ranking, skill extraction, salary model, career predictions.
- `alembic/` — database migration scripts.
- `scripts/` — utility scripts for one-off operations (migrate data to supabase, seed, etc.).

---

## Directory map — file-by-file descriptions

NOTE: The descriptions below were generated from code structure and file names to provide an accurate map of responsibilities. If you want fully verbatim docstrings or deep inward code commentary for any file, I can expand that section on demand.

### app/

- `app/main.py` — Application bootstrap. Creates FastAPI app, mounts routers, and applies middleware. Entrypoint for uvicorn.

### app/api/

- `app/api/router.py` — Top-level API router aggregator. Imports and includes sub-routers from `app/api/routes`.
- `app/api/routes/auth.py` — Authentication endpoints (login, token refresh, registration, etc.). Uses `app/services/auth_service` and `app/schemas/auth.py`.
- `app/api/routes/users.py` — User-related endpoints: get current user, update profile, avatar endpoints (upload/delete), etc.
- `app/api/routes/profile.py` — Profile-specific endpoints (education/experience/external links). Delegates to `profile_repo` and `profile_service`.
- `app/api/routes/jobs.py` — CRUD and listing endpoints for Jobs. Ties to `job_service`, `job_repo`, and recommendation endpoints.
- `app/api/routes/programs.py` — Program endpoints including flyer uploads and program CRUD. Uses `program_service` and integrates Supabase flyer upload.
- `app/api/routes/recommendations.py` — Program and job recommendation endpoints. Uses `job_recommendation_service` and `program_recommendation_service`.
- `app/api/routes/resumes.py` — Resume upload and processing endpoints; invokes resume parsing and skill extraction services.
- `app/api/routes/chatbot.py` — Chatbot endpoint: receives a message payload and forwards to `chatbot_service.handle_chat_message` (optionally using LLM provider).
- `app/api/routes/skills.py` — Skills listing and CRUD, aliases, searching (autocomplete).
- `app/api/routes/student_interests.py` — Endpoints for student interest CRUD and retrieval (student-specific feature).
- `app/api/routes/notifications.py` — Notification listing and mark-as-read endpoints.
- `app/api/routes/analytics.py` — Admin/aggregated analytics endpoints.
- `app/api/routes/applications.py` — Job application endpoints (apply, list applications, update status).
- `app/api/routes/institutions.py` — Institution-related endpoints and program management for institutions.
- `app/api/routes/employer.py` — Employer-specific operations and dashboards.
- `app/api/routes/career.py` — Career prediction endpoints wrapping ML career utilities.

### app/services/

This folder contains business logic. Key modules:

- `app/services/auth_service.py` — JWT generation, token validation, password handling, user login flow.
- `app/services/chatbot_service.py` — Orchestrates chatbot replies. Uses rule-based logic and optionally an LLM provider (Groq); maps to `app/schemas/chatbot.py` response model.
- `app/services/job_service.py` — Job creation, update, and business rules around job visibility and search filtering.
- `app/services/job_recommendation_service.py` — Matching jobs to users: combines skill-based scoring, semantic matching (ML), and ranking rules.
- `app/services/program_recommendation_service.py` — Similar to job recommendation but for educational programs; may inject `flyer_url` and other presentation fields.
- `app/services/program_service.py` — Program management and flyer handling (uploads to Supabase) and program-specific business rules.
- `app/services/resume_service.py` — Handles resume uploads, parsing, and invoking the skill-extraction pipeline.
- `app/services/skill_extraction_model_service.py` — Wraps local or ML-driven skill extraction models used when parsing resumes.
- `app/services/application_service.py` — Application lifecycle (apply, withdraw, status changes).
- `app/services/notification_service.py` — Notification creation and delivery orchestration.
- `app/services/analytics_service.py` — Aggregation endpoints for dashboards.
- `app/services/match_explain_service.py` — Produces human-friendly explanations for why a job/program matched a user.
- `app/services/ai_match_service.py` — Helper that uses ML components to compute vector similarity, scoring, and ranking.
- `app/services/student_interest_service.py` — CRUD + enrichment for learner interests.

### app/repositories/

Data access layer — wraps SQLAlchemy queries and keeps raw SQL/ORM code centralized.

- `app/repositories/user_repo.py` — User read/write and lookup helpers. Used by authentication and profile endpoints.
- `app/repositories/profile_repo.py` — Profile details (education, experience, external links) read/write functions.
- `app/repositories/job_repo.py` — CRUD and search helpers for job listings.
- `app/repositories/program_repo.py` — CRUD for educational programs.
- `app/repositories/skill_repo.py` — Skill canonicalization, aliasing, and search helpers.
- `app/repositories/resume_repo.py` — Resume record storage and retrieval.
- `app/repositories/*_repo.py` — Other repositories (notifications, applications, institutions, program_interest, resume_skill, job_skill, job_save, etc.) each expose a small set of DB CRUD functions used by services.

### app/models/

SQLAlchemy ORM models describing DB tables. Files correspond to domain entities:

- `app/models/user.py` — `User` model, authentication fields, and avatar/resume references.
- `app/models/profile.py` — Education/Experience/External Links tables and relationships.
- `app/models/job.py` — Job table, posting metadata, company/institution linkage.
- `app/models/program.py` — Program table with flyer path and related fields.
- `app/models/skill.py` & `skill_alias.py` — canonical skill table and aliases used to dedupe/expose skills.
- `app/models/resume.py`, `resume_skill.py` — Resume records and extracted-skill mappings.
- `app/models/notification.py` — Notification table.
- `app/models/application.py` — Applications table linking users and jobs.

### app/schemas/

Pydantic request/response schemas used by routes and services for validation and serialization.

- `app/schemas/auth.py` — Auth payloads and responses.
- `app/schemas/chatbot.py` — `ChatbotMessageRequest` and `ChatbotMessageResponse` models used by the chat endpoint.
- `app/schemas/profile.py`, `job.py`, `program.py`, etc. — Schema definitions mirroring models for API consumption.

### app/core/

- `app/core/config.py` — Central settings (Pydantic `BaseSettings`) that read env vars like DB URL, Supabase keys, and LLM settings.
- `app/core/database.py` — SQLAlchemy engine creation, `SessionLocal`, and `get_db` dependency helper used in routes.
- `app/core/deps.py` — FastAPI dependency helpers for auth, role checks, pagination, etc. `require_role` and `require_roles` live here.
- `app/core/security.py` — Password hashing and token utilities.
- `app/core/supabase.py` — Supabase client helpers to upload files and create public URLs for assets.

### app/ml/

Machine-learning and NLP utilities used by recommendation and resume parsing.

- `app/ml/matching/vectorizer.py` — Converts skills or text into vectors for similarity matching.
- `app/ml/matching/similarity.py` — Similarity measures between vectors.
- `app/ml/matching/ranker.py` — Ranking and combining multiple scoring signals into a final score.
- `app/ml/nlp/skill_extractor.py` — NLP skill-extraction heuristics and model wrappers.
- `app/ml/nlp/cleaner.py` — Text cleaning utilities used before parsing or embedding.
- `app/ml/salary/salary_model.py` — Salary prediction model and endpoint helpers.

### alembic/

Migration tooling and revision scripts. Recent migration files include:

- `alembic/versions/2026_04_15_add_student_interests.py` — Adds student interest table.
- `alembic/versions/af1de95f16b5_add_user_avatar.py` — Adds user avatar fields.
- `alembic/versions/2026_04_15_add_program_flyer_fields.py` — Adds flyer metadata to program table.

Read `alembic/README` or `alembic/env.py` for migration configuration and revision generation details.

### scripts/

Utility and maintenance scripts for one-off tasks. Examples:

- `scripts/seed_dev_users.py`, `seed_admin.py` — Create test/dev accounts and initial data.
- `scripts/migrate_uploads_to_supabase.py` — Move existing upload blobs to Supabase Storage and update DB paths.
- `scripts/create_supabase_buckets.py` — Create the required storage buckets in Supabase programmatically.
- `scripts/delete_uploads.py` — Delete orphaned uploads.


## Example request flows (where to look)

- User signs up / logs in: `app/api/routes/auth.py` -> `app/services/auth_service.py` -> `app/repositories/user_repo.py`.
- Upload avatar: `app/api/routes/users.py` -> `app/core/supabase.py` (upload) -> `app/repositories/user_repo.py` (persist path).
- Upload resume and parse skills: `app/api/routes/resumes.py` -> `app/services/resume_service.py` -> `app/services/skill_extraction_model_service.py` -> `app/repositories/resume_repo.py`.
- Get job recommendations: `app/api/routes/recommendations.py` -> `app/services/job_recommendation_service.py` -> `app/ml/matching/*`.
- Chatbot message: `app/api/routes/chatbot.py` -> `app/services/chatbot_service.py` -> optional LLM provider gateway.

## How to extend or debug

- To add a new API route: add a Pydantic schema in `app/schemas/`, implement business logic in `app/services/`, and expose routes in `app/api/routes/` using the `get_db` and `require_role` dependencies as necessary.
- To add DB fields: create SQLAlchemy model fields in `app/models/*`, write an alembic revision, migrate, and update any repository/service code that references the model attributes.
- To trace slow recommendation queries: add logging in `job_recommendation_service.py`, and use the `app/ml/matching` modules to profile vectorization and ranking.

## Next steps & recommendations

1. I can generate expanded per-file documentation (including key functions and docstrings) for any directories you care most about: `services/`, `api/routes/`, `models/`, or `ml/`.
2. Add an automated developer checklist (local dev `Makefile` or `scripts/dev_setup.sh`) for bootstrapping env vars, DB, and Supabase buckets.
3. Add more unit tests around `resume_service`, `chatbot_service`, and recommendation ranking to catch regressions.

---

If you'd like, I will now expand this README to include verbatim docstrings and short summaries for each of the 140+ Python files (one-by-one). That will produce a very long README — I can do it in batches (for example: `app/api/routes`, then `app/services`, then `app/repositories`, etc.). Which directory should I start expanding first?
# SkillLink Backend

**Overview**
- Small FastAPI backend for SkillLink: auth, jobs, resumes, profiles, and Supabase storage integration.

**Quick Start**
- **Clone:** `git clone <repo>`
- **Create venv:** `python -m venv .venv && .venv\Scripts\Activate.ps1` (Windows) or `source .venv/bin/activate` (macOS/Linux)
- **Install deps:** `pip install -r requirements.txt`
- **Run locally:** `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`

**Environment**
- See [.env](.env) for example values.
- Important vars:
  - **DATABASE_URL:** Postgres connection string (Supabase recommended)
  - **SUPABASE_URL:** Supabase project URL
  - **SUPABASE_KEY:** Supabase service key (keep secret)
  - **SUPABASE_BUCKET / SUPABASE_AVATAR_BUCKET:** storage buckets
  - **JWT_SECRET:** signing secret for access tokens
  - **CHATBOT_USE_LLM, GROQ_***: optional LLM settings

**Database / Migrations**
- Migrations are managed by Alembic. Typical workflow:
  - `alembic revision --autogenerate -m "message"`
  - `alembic upgrade head`
- Config is in `alembic.ini` and `alembic/`.

**Uploads / Storage**
- Files are stored in Supabase Storage buckets. Use the migration script to move local uploads:
  - [scripts/migrate_uploads_to_supabase.py](scripts/migrate_uploads_to_supabase.py)
- Supabase helpers live in [app/core/supabase.py](app/core/supabase.py).

**Cloud Run / Deployment**
- Containerization is provided by [Dockerfile](Dockerfile) and CI by [cloudbuild.yaml](cloudbuild.yaml).
- Deployment notes and secret handling are in [README_DEPLOY_CLOUD_RUN.md](README_DEPLOY_CLOUD_RUN.md).
- Quick deploy (example):
  - Create secrets in Secret Manager (ensure UTF-8, no BOM)
  - `gcloud run deploy skilllink-backend --image gcr.io/$PROJECT/skilllink-backend:latest --set-secrets "DATABASE_URL=database-url:latest,SUPABASE_KEY=supabase-key:latest,SUPABASE_URL=supabase-url:latest"`

**Smoke Tests**
- The app exposes `/health` and docs at `/docs` (Swagger UI).
- Example local checks:
  - `curl -s https://<service>/health`
  - Register/login via `/api/auth` as part of integration checks.

**CI / Images**
- Build locally: `docker build -t gcr.io/$PROJECT/skilllink-backend:latest .`
- Push: `docker push gcr.io/$PROJECT/skilllink-backend:latest`

**Contributing**
- Follow the existing code style. Open a PR to `dev` for feature work. Keep secrets out of commits.

**Files of interest**
- App entry: [app/main.py](app/main.py)
- Router: [app/api/router.py](app/api/router.py)
- Database helpers: [app/core/database.py](app/core/database.py)
- Supabase helper: [app/core/supabase.py](app/core/supabase.py)

**License**
- Check repository root for license file or choose a license before publishing.
