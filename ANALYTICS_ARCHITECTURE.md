# AlgoTrail Analytics & Presence Architecture

## 1. Collections & Indexes

- **`UserModel` (`users`)**: Stores `role` (`student` | `admin`), `status` (`active` | `suspended`), `lastActiveAt` (indexed).
- **`UserProgressModel` (`userprogresses`)**: Tracks per-user, per-problem status (`viewed`, `attempted`, `visualized`, `manually_completed`, `accepted`, `solved`), `attemptsCount`, and stage timestamps (`viewedAt`, `attemptedAt`, `manuallyCompletedAt`, `acceptedAt`, `revisedAt`). Indexed by `{ userId: 1, algorithmId: 1 }` (unique) and `{ userId: 1, lastStudiedAt: -1 }`.
- **`SubmissionModel` (`submissions`)**: Stores Judge0 verdicts, language, runtime, memory, and test-case counts. Indexed by `{ userId: 1, createdAt: -1 }` and `{ userId: 1, algorithmId: 1, createdAt: -1 }`.
- **`ActivityEventModel` (`activityevents`)**: Unified event stream for `user_registered`, `user_login`, `problem_opened`, `stage_completed`, `visualization_completed`, `code_executed`, `solution_submitted`, `verdict_received`, `problem_completed`, `revision_completed`, and `ai_tutor_request`.
  - **Duplicate Prevention**: Unique compound index `{ userId: 1, dedupeKey: 1 }` ensures repeated clicks, page refreshes, and duplicate stage opens within the same day/hour do not inflate analytics.
  - **Query Indexes**: `{ userId: 1, occurredAt: -1 }`, `{ eventType: 1, occurredAt: -1 }`, `{ algorithmId: 1, eventType: 1, occurredAt: -1 }`.
- **`UserPresenceModel` (`userpresences`)**: Updated by a throttled authenticated heartbeat (`POST /api/learning/heartbeat`, max once per 45–60s). Indexed by `{ lastSeenAt: -1 }`.
- **`AdminAuditLogModel` (`adminauditlogs`)**: Immutable administrative action trail indexed by `{ createdAt: -1 }` and `{ action: 1, createdAt: -1 }`.
- **`ProblemOverrideModel` (`problemoverrides`)**: Stores non-destructive plain-text content edits and publication overrides keyed by `algorithmId` (unique).

## 2. Recently Active Definition

- "Recently active users" is defined using a **5-minute inactivity threshold** (`lastSeenAt >= now - 5 minutes`).
- The UI explicitly labels this as **Recently Active (Last 5 Min)** rather than an exact live socket count.

## 3. Aggregation & Privacy

- All overview metrics, DAU/WAU/MAU, topic analytics, and per-problem acceptance rates are computed with MongoDB aggregation pipelines (`$match`, `$group`, `$lookup`, `$dateToString`).
- No passwords, password hashes, JWTs, or private AI Tutor chat histories are exposed to admin endpoints.
- **Retention**: `ActivityEventModel` and `AdminAuditLogModel` retain minimal non-PII event metadata (`algorithmId`, `eventType`, `stage`, `occurredAt`); `ActivityEventModel` queries for student heatmaps are windowed to 370 days.
