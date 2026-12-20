# AlgoVision AI — External Services & Environment Setup Guide

This guide explains how to configure environment variables in the root `.env` file and connect AlgoVision AI to MongoDB Atlas, JWT authentication, Judge0 code execution, and the Gemini AI Tutor.

> **Security Note:** Never commit `.env` to Git. The root `.gitignore` already ignores `.env`, `.env.local`, and `apps/*/.env`.

---

## 1. Quick Start

1. Copy `.env.example` to `.env` in the **repository root** (`dp visualizer project/.env`):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Fill in your credentials in `.env` (see sections below).
3. Start both frontend and backend servers concurrently from the repository root:
   ```powershell
   npm run dev
   ```
   - **Frontend (Web):** `http://localhost:5173`
   - **Backend (API):** `http://localhost:5000/api`
   - **Health Check:** `http://localhost:5000/api/health`

---

## 2. Environment Variables Reference

| Variable | Required | Default / Example | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Express API port |
| `NODE_ENV` | No | `development` | Runtime environment (`development` \| `production` \| `test`) |
| `CORS_ORIGIN` | Yes | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `VITE_API_BASE_URL` | Yes | `http://localhost:5000/api` | Frontend API base URL |
| `MONGODB_URI` | For persistence/auth | `mongodb+srv://...` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | For auth | 32+ char random string | Signs short-lived access JWTs |
| `JWT_REFRESH_SECRET` | For auth | 32+ char random string | Signs HTTP-only refresh JWTs |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token TTL |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token TTL |
| `AI_PROVIDER` | For AI Tutor | `gemini` | Preferred AI provider (`gemini` or `openai`) |
| `GEMINI_API_KEY` | If `AI_PROVIDER=gemini` | `AIza...` | Google Gemini API key |
| `OPENAI_API_KEY` | If `AI_PROVIDER=openai` | `sk-...` | Optional OpenAI API key |
| `EXECUTION_PROVIDER` | For Run/Submit | `judge0` | Execution backend (`judge0` or `piston`) |
| `JUDGE0_API_URL` | For Judge0 | `https://ce.judge0.com` | Public Judge0 CE endpoint (free, no key needed) |
| `JUDGE0_API_KEY` | Optional | _(empty)_ | Only needed if using RapidAPI or a private Judge0 instance |
| `JUDGE0_API_HOST` | Optional | _(empty)_ | Only needed for RapidAPI (`judge0-ce.p.rapidapi.com`) |

---

## 3. Step-by-Step Credential Setup

### A. MongoDB Atlas (Database & User Accounts)
1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Create a free **M0 Sandbox** cluster (or use an existing cluster).
3. Under **Database Access**, create a database user with **Read and write to any database** permissions and note the username and password.
4. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for local development).
5. Click **Connect -> Drivers -> Node.js**, copy the `mongodb+srv://...` connection string, replace `<password>` with your database user's password, and paste it into `MONGODB_URI` in `.env`.
   - *Note for Windows DNS issues:* `apps/api/src/config/db.ts` configures Node's DNS resolver to fall back cleanly (`8.8.8.8`, `1.1.1.1`) if local Windows DNS refuses `SRV` queries.

### B. JWT Secrets (Authentication)
Generate two independent cryptographically random secrets locally using Node.js (do not reuse the same value for both):
```powershell
node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(48).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(48).toString('hex'))"
```
Paste both values into `.env`.

### C. Judge0 Code Execution (C++, Python, Java)
- **Recommended Free Setup (Default):** Use the official public Judge0 Community Edition endpoint:
  ```env
  EXECUTION_PROVIDER=judge0
  JUDGE0_API_URL=https://ce.judge0.com
  JUDGE0_API_KEY=
  JUDGE0_API_HOST=
  ```
  No credit card or RapidAPI subscription is required.
- **Alternative (Self-hosted / RapidAPI):** If you later host your own Judge0 instance or use RapidAPI, set `JUDGE0_API_URL`, `JUDGE0_API_KEY`, and `JUDGE0_API_HOST` accordingly.

### D. Google Gemini API (AI DSA Tutor)
1. Open [Google AI Studio](https://aistudio.google.com/apikey).
2. Click **Create API key** in a Google Cloud project.
3. Paste the key into `.env`:
   ```env
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_key_here
   ```

---

## 4. Verifying Service Readiness

Once `.env` is saved and `npm run dev` is running, check:
```powershell
Invoke-RestMethod http://localhost:5000/api/health
```
You should see `database.connected: true`, `execution.configured: true`, and `aiTutor.configured: true`.

If a service credential is missing or invalid, AlgoVision AI starts in **graceful degraded mode**: unrelated endpoints and frontend visualization features continue working while the specific unconfigured service returns a clear `503` readiness message.


---

## Language Capability Matrix (Verified on Judge0 CE)

AlgoVision AI queries and uses verified Judge0 CE (`https://ce.judge0.com/languages`) language IDs centralized in `packages/algo-engine/src/languages.ts`:

| Language | Judge0 CE ID | Runtime / Compiler | Execution (`Run` / `Submit`) | Reference Solutions | Custom Code Tracing |
| --- | --- | --- | --- | --- | --- |
| **C++** | `105` | GCC 14.1.0 | Supported & Verified | Default (All published problems) | Not supported |
| **Python** | `100` | Python 3.12.5 | Supported & Verified | Supported (All published problems) | Supported (`Trace Python`) |
| **Java** | `91` | JDK 17.0.6 | Supported & Verified | Incremental | Not supported |
| **C** | `103` | GCC 14.1.0 | Supported & Verified | Starter template | Not supported |
| **JavaScript** | `102` | Node.js 22.08.0 | Supported & Verified | Starter template | Not supported |
| **TypeScript** | `101` | TypeScript 5.6.2 | Supported & Verified | Starter template | Not supported |
| **Go** | `107` | Go 1.23.5 | Supported & Verified | Starter template | Not supported |
| **Rust** | `108` | Rust 1.85.0 | Supported & Verified | Starter template | Not supported |
| **C#** | `51` | Mono 6.6.0.161 | Supported & Verified | Starter template | Not supported |

> **Note:** Synchronized dry-run visualizations map deterministic `StepFrame` events to semantic lines in the displayed C++17, Python 3, or TypeScript reference implementation (`mapFrameToReferenceLine`), without reusing TypeScript line numbers for C++ or Python.


---

## AI Tutor Architecture & Provider Configuration

- **Provider:** Configured in server `.env` via `AI_PROVIDER=gemini` and `GEMINI_API_KEY` (kept strictly server-side; never exposed to `apps/web`). Optional `GEMINI_MODEL` overrides the default fallback chain (`gemini-2.5-flash-lite` -> `gemini-3-flash-preview` -> `gemini-2.5-flash` -> `gemini-flash-latest`).
- **Rate Limits & Safety:** `apps/api/src/routes/aiTutor.ts` enforces per-minute rate limits (`15 req/min` guest, `30 req/min` authenticated), Zod input length bounds, and untrusted-input isolation (`<untrusted_user_code>`, `<untrusted_execution_result>`, `<untrusted_user_message>`). When no valid API key is present, `/api/ai/tutor` returns `503 AI_PROVIDER_NOT_CONFIGURED` instead of fabricating responses.
- **Context & Pedagogical Sequence:** `apps/api/src/services/aiContextBuilder.ts` injects verified `@algovision/engine` problem metadata, current learning stage, `ProblemScene` state, custom input, active reference code, `StepFrame` variables/line, user code, and latest execution verdict, guiding the tutor through the 9-step beginner-to-advanced teaching sequence.
- **Validated Interactive Actions:** `extractAndValidateTutorActions` parses ```` ```tutor-actions ```` blocks, validates every action (`open_visual_scene`, `load_example`, `goto_step`, `highlight_line`, `open_approach`, `compare_approaches`) against the problem registry, strips raw JSON from visible Markdown, and emits `actions` over SSE as user-clickable buttons.
