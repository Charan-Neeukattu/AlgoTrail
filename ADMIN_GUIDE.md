# AlgoTrail Administration Guide

## 1. Role-Based Access Control (RBAC)

- **Roles**: `student` (default for every newly registered account) and `admin`.
- **Registration Security**: Public registration (`POST /api/auth/register`) always assigns `role: 'student'` and ignores any client-supplied role field.
- **Backend Enforcement**: Every `/api/admin/*` route requires a valid JWT (`requireAuth`) and server-verified admin privileges (`requireAdmin`), returning `401` when unauthenticated and `403` for non-admin or suspended accounts.
- **Frontend Enforcement**: Only users with `authUser.role === 'admin'` see the **Admin** navigation entry. Direct navigation to `/admin/*` by a non-admin redirects to `/`.

## 2. Promoting an Existing Account to Administrator

1. First, register the account normally through the UI (`/auth`).
2. Run the server-side bootstrap script from the repository root:

```bash
npm run admin:promote -- --email your-email@example.com
```

3. Sign out and sign back in (or refresh the session) so your JWT reflects the updated `admin` role.
4. No administrator passwords or secrets are hardcoded anywhere in the codebase.

## 3. Admin Console Sections

- **Overview (`/admin`)**: Database-derived KPIs (total users, registrations, DAU/WAU/MAU, recently active users within 5 minutes, submissions, acceptance rate, AI Tutor usage, code execution usage), date filters (`Today`, `Last 7d`, `Last 30d`, `Custom`), daily activity trend chart, and near-real-time activity feed (polled every 15s).
- **Users (`/admin/users`)**: Searchable, paginated user table with learning summaries and account suspension/reactivation (with confirmation and audit logging). Passwords, hashes, JWTs, and private AI conversations are never exposed.
- **Problems (`/admin/problems`)**: View all registered problems, inspect verification status, edit plain-text educational overrides, preview workspaces, and unpublish/republish problems without breaking student progress or IDs.
- **Submissions (`/admin/submissions`)**: Paginated Judge0 submission log filterable by language, verdict, problem ID, and date range. Hidden test cases are never exposed.
- **Analytics (`/admin/analytics`)**: Per-problem opens, attempts, submissions, acceptance rates, completion rates, average attempts before acceptance, visualization usage, most-practiced problems, low-acceptance alerts, and topic-level analytics.
- **System Health (`/admin/health`)**: Live readiness checks and latency for Backend API, MongoDB Atlas, Code Execution provider, and AI Tutor provider, plus request counts and recent service errors.
- **Audit Logs (`/admin/audit`)**: Immutable record of administrative actions (`promote_admin`, `suspend_user`, `reactivate_user`, `edit_problem_content`, `unpublish_problem`, `publish_problem`).
