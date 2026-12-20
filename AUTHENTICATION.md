# AlgoVision AI — Authentication & Session Architecture

## Root Causes Fixed

1. **Profile Route Bug:** `Navbar.tsx` previously linked `Profile` and the logged-in user badge to `/auth`, which always rendered the Sign In / Register form. Added a dedicated authenticated `/profile` route (`ProfilePage.tsx`) and `<PublicOnlyAuth>` on `/auth` so authenticated users never see the login form.
2. **Unprotected Student Routes & Guest Mode:** Removed `"Continue in Guest Mode"` from `AuthPage.tsx` and wrapped `/`, `/dashboard`, `/library`, `/workspace/:algoId`, `/labs`, `/compare`, `/complexity`, `/interview`, and `/profile` in `<RequireAuth>`. Unauthenticated visitors are immediately redirected to `/auth` while preserving their intended destination (`location.state.from`).
3. **Session Hydration & StrictMode Double-Refresh Race:** Added startup session hydration via `POST /api/auth/refresh` + `GET /api/auth/me` with a `SessionLoadingScreen` (`authStatus === 'checking'`) to prevent login flashes, and deduplicated `refreshSessionApi()` with an in-flight singleton promise so React `StrictMode` double-mounts never trigger concurrent refresh-token rotation collisions.
4. **Cross-Account Cache Isolation:** Updated `useAppStore` (`partialize`) to persist only UI theme preferences (`theme`, `highContrast`) and clear all user-specific progress, bookmarks, revision items, drafts, and notes on `clearAuth()`.

---

## Security & Backend Endpoints

- **Password Hashing:** `bcryptjs` (cost factor `12`).
- **JWT & Refresh Token Rotation:** Short-lived access JWTs (`JWT_ACCESS_EXPIRES_IN=15m`) paired with HttpOnly `SameSite=Lax` refresh cookies (`algovision_refresh`, `path=/api/auth`, `secure: NODE_ENV === 'production'`). Each refresh token carries a unique `jti` (`crypto.randomUUID()`), and its SHA-256 hash is stored in `UserModel.refreshTokenHashes`.
- **Rotation & Revocation:** `POST /api/auth/refresh` validates the cookie against `refreshTokenHashes`, issues a rotated token pair, and invalidates the previous token hash. `POST /api/auth/logout` removes the token hash from MongoDB and clears the cookie.
- **Rate Limiting:** `express-rate-limit` (`20 req/min` on `/api/auth/*`).
- **Endpoints:**
  - `GET /api/auth/capabilities` — reports whether SMTP password reset and Google OAuth are configured.
  - `POST /api/auth/register` — creates user + `UserPreferenceModel`, issues access token + HttpOnly refresh cookie.
  - `POST /api/auth/login` — verifies password, rotates/stores refresh token hash, sets cookie.
  - `POST /api/auth/refresh` — verifies & rotates HttpOnly refresh cookie, returns `{ accessToken, user }`.
  - `POST /api/auth/logout` — revokes refresh token hash in MongoDB and clears cookie.
  - `GET /api/auth/me` (`requireAuth`) — returns user profile, preferences, solved count, and streaks.
  - `PATCH /api/auth/profile` (`requireAuth`) — updates `name`, `learningGoals`, `preferredLanguage`, `theme`, `tutorMode`.
  - `POST /api/auth/change-password` (`requireAuth`) — verifies current password, updates hash, rotates session tokens.
  - `POST /api/auth/forgot-password` / `POST /api/auth/reset-password` — enabled only when `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` are configured.
