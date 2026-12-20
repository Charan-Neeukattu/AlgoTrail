# AlgoVision AI — REST API Documentation

**Base URL:** `http://localhost:5000/api`  
**Authentication:** Bearer JWT Access Token (`Authorization: Bearer <token>`) + `HttpOnly` Refresh Cookie (`algovision_refresh`).

---

## 1. Health
- `GET /health` — Service health check.

## 2. Authentication (`/api/auth`)
- `POST /auth/register` — Register `{ name, email, password }` (`201` / `409` duplicate).
- `POST /auth/login` — Sign in `{ email, password }` (`200` / `401`).
- `POST /auth/refresh` — Rotate access token using HTTP-only refresh cookie.
- `POST /auth/logout` — Clear refresh cookie.
- `GET /auth/me` *(Protected)* — Current user profile.
- `POST /auth/forgot-password` — Sends reset token via SMTP (`503` if SMTP unconfigured).
- `POST /auth/reset-password` — Resets password using `{ token, newPassword }`.
- `GET /auth/google` — Optional Google OAuth entry (`503` if OAuth credentials unconfigured).

## 3. Code Execution & Custom Tracing (`/api/execute`)
- `GET /execute/status` — Judge0 configuration & supported languages.
- `POST /execute/run` — Execute `{ language, sourceCode, stdin?, expectedOutput? }` in Judge0 sandbox.
- `POST /execute/submit` — Evaluate against algorithm test suite; persists `Submission` & `UserProgress` if authenticated.
- `POST /execute/trace` — Instrumented Python 3 line/variable tracing in Judge0 sandbox (`422` for C++/Java).

## 4. Context-Aware AI Tutor (`/api/ai`)
- `GET /ai/status` — AI provider (`gemini` / `openai`) status.
- `POST /ai/tutor` — SSE stream grounded in verified algorithm metadata, active `StepFrame`, and tutor mode.

## 5. Learning, Dashboard, Roadmap & Revision (`/api/learning`, *Protected*)
- `GET /learning/dashboard` — Real DB-computed stats, topic completion, 4-track roadmap, and prerequisite-aware next problem recommendation.
- `POST /learning/progress` — Record `{ algorithmId, status, lastApproach?, timeSpentSec? }`.
- `GET /learning/submissions` — Paginated & filtered (`?page=1&limit=10&algorithmId=&verdict=`) submission history.
- `GET /learning/drafts/:algorithmId/:language` & `PUT /learning/drafts` — Saved code drafts.
- `GET / POST / DELETE /learning/bookmarks` — Bookmark management with personal notes.
- `GET / POST / DELETE /learning/revision` — Revision queue with confidence levels (`low`/`medium`/`high`), notes, and prioritized recommendations.
- `GET / PUT /learning/preferences` — Theme, preferred language, and tutor mode preferences.

- `POST /learning/activity` — Record deduplicated `{ algorithmId, eventType, stage?, timezone? }` events (`stage_completed`, `problem_completed`, `revision_completed`).
- `POST /learning/heartbeat` — Throttled presence heartbeat (`{ path, algorithmId? }`) updating `UserPresence` & `User.lastActiveAt`.
- `GET /learning/problem-overrides` — Active problem publication & educational content overrides.

## 6. Administration (`/api/admin`, *Protected: `requireAuth` + `requireAdmin`*)
Returns `401` if unauthenticated and `403` for non-admin or suspended accounts.
- `GET /admin/overview?range=today|7d|30d|custom&from=&to=` — Aggregated platform metrics (users, DAU/WAU/MAU, recently active within 5 min, submissions, acceptance rate, AI & execution usage, daily trend).
- `GET /admin/activity/recent` — Latest 25 deduplicated activity events and recently active users (5-minute threshold).
- `GET /admin/users?search=&status=&page=1&limit=15` — Searchable, paginated user list with solved & submission counts (excludes sensitive credentials).
- `GET /admin/users/:id` — Detailed learning statistics for a specific user.
- `PATCH /admin/users/:id/status` — Suspend or reactivate an account (`{ status: 'active' | 'suspended', reason? }`), logged to `AdminAuditLog`.
- `GET /admin/analytics/problems?topic=&difficulty=&search=` — Per-problem & topic-level analytics (opens, attempts, acceptance rate, completion rate, avg attempts before acceptance, visualization usage).
- `GET /admin/submissions?language=&verdict=&algorithmId=&from=&to=&page=1&limit=20` — Paginated submission monitoring.
- `GET /admin/problems?search=&topic=&status=&page=1&limit=25` — Problem catalog & override listing.
- `PATCH /admin/problems/:algorithmId` — Edit plain-text educational overrides or publish/unpublish status, logged to `AdminAuditLog`.
- `GET /admin/system-health` — Live readiness checks & latencies for API, MongoDB, Execution provider, and AI Tutor, plus request counts and recent errors.
- `GET /admin/audit-logs?action=&page=1&limit=20` — Paginated administrative audit log.
