# AlgoTrail

**Understand the logic. Master the algorithm.**

AlgoTrail is a full-stack, visual-first Data Structures and Algorithms learning platform featuring **407** verified problems across **17** structured topics, interactive real-world problem scenes, deterministic step-by-step dry runs, a LeetCode-style multi-language coding workspace, an optional context-aware AI Tutor, MongoDB-backed student progress analytics, and an admin console.

---

## Key Features

- **Structured 17-Topic DSA Roadmap:** 407 `fully_verified` problems organized by beginner, intermediate, and advanced subtopics with search, filters, bookmarks, personal notes, and revision queues.
- **6-Stage Learning Workspace:** `Problem` → `Visual Explanation` → `Solutions` → `Dry Run` → `Practice` → `Revision`.
- **Deterministic Trace & Visualization Engine:** Synchronized C++ / Python line highlighting, variable & memory state inspector, forward/backward playback, timeline scrubbing, custom inputs, and problem-specific SVG scenes (e.g., Koko Eating Bananas, Aggressive Cows, Book Allocation, N-Queens, Linked List Reversal, Dijkstra).
- **LeetCode-Style Coding Playground:** Problem-specific `Solution` signatures, Monaco Editor with local formatting, C++ / Python / Java / C / JavaScript execution via **OnlineCompiler.io** (free tier: 100,000 runs/month), and server-side test harnesses.
- **Context-Aware AI Tutor:** Streaming Gemini-powered assistant with beginner, detailed, interview, hint-only, debugging, and quiz modes.
- **Secure Authentication & Analytics:** Email OTP verification and password recovery (SMTP / Resend), JWT + `HttpOnly` refresh cookies, per-user progress isolation, GitHub-style activity heatmap, and role-based Admin Analytics (`/admin`).

---

## Tech Stack

- **Frontend (`apps/web`):** React 18, TypeScript, Vite, Tailwind CSS, Zustand, Monaco Editor, Lucide Icons
- **Algorithm Engine (`packages/algo-engine`):** Shared TypeScript catalog (`407` problems), deterministic `StepFrame` trace engine, `ProblemSignature` & execution harness generator
- **Backend (`apps/api`):** Node.js, Express 5, TypeScript (`tsx`), Mongoose, MongoDB Atlas, JWT, Nodemailer, Gemini API, OnlineCompiler.io API

---

## Repository Structure

```text
.
├── apps/
│   ├── api/                 # Express REST API, auth, OTP, AI Tutor, execution, admin
│   └── web/                 # React + Vite frontend
├── packages/
│   └── algo-engine/         # 407-problem catalog, trace engine, signatures & harnesses
├── scripts/
│   ├── audit-catalog.ts     # Regenerates verification manifests
│   └── dev.mjs              # Concurrent local dev launcher
├── netlify.toml             # Netlify frontend build & /api/* proxy config
├── render.yaml              # Render free-tier backend service blueprint
├── .env.example             # Safe environment variable template
└── verification-manifest.json
```

---

## Local Development Setup

### Prerequisites
- Node.js 22+
- MongoDB Atlas connection string
- OnlineCompiler.io free API key (for live code execution)
- Gemini API key (for AI Tutor)
- Gmail App Password or Resend API key (for Email OTP verification)

### Installation

```bash
npm install
cp .env.example .env
```

Edit `.env` with your local credentials (never commit `.env`):

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
VITE_API_BASE_URL=http://localhost:5000/api

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/algovision?retryWrites=true&w=majority
JWT_ACCESS_SECRET=<random-64-char-hex>
JWT_REFRESH_SECRET=<different-random-64-char-hex>

EXECUTION_PROVIDER=onlinecompiler
ONLINECOMPILER_API_URL=https://api.onlinecompiler.io
ONLINECOMPILER_API_KEY=<your-onlinecompiler-api-key>
ONLINECOMPILER_MONTHLY_QUOTA=100000
ONLINECOMPILER_MAX_CONCURRENT=4

AI_PROVIDER=gemini
GEMINI_API_KEY=<your-gemini-api-key>

EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<your-gmail@gmail.com>
SMTP_PASS=<your-16-char-app-password>
SMTP_FROM=AlgoTrail <your-gmail@gmail.com>
OTP_HMAC_SECRET=<random-64-char-hex>
```

### Commands

```bash
npm run dev         # Start backend (port 5000) and frontend (port 5173)
npm run typecheck   # Typecheck algo-engine, api, and web
npm test            # Run all unit, integration, and catalog tests
npm run build       # Production build across all workspaces
```

---

## Zero-Cost Production Deployment (Netlify + Render)

### 1. Backend on Render (Free Web Service)
- Uses [`render.yaml`](render.yaml) (`buildCommand: npm ci && npm --workspace=apps/api run build`, `startCommand: npm --workspace=apps/api run start`, `healthCheckPath: /api/health`).
- Set `NODE_ENV=production`, `CORS_ORIGIN=https://<your-site>.netlify.app`, and all secret env vars (`MONGODB_URI`, `JWT_*`, `OTP_HMAC_SECRET`, `ONLINECOMPILER_API_KEY`, `GEMINI_API_KEY`, `SMTP_*`) in the Render Dashboard.

### 2. Frontend on Netlify (Free Starter)
- Uses [`netlify.toml`](netlify.toml) (`base: .`, `command: npm --workspace=apps/web run build`, `publish: apps/web/dist`, Node 22).
- Includes a same-origin `/api/*` proxy redirect to Render so `HttpOnly` refresh cookies work across browsers, plus SPA `/*` → `/index.html` fallback.
- Update the `/api/*` target in `netlify.toml` to your actual Render URL and set `VITE_API_BASE_URL=/api` in Netlify Environment Variables.

### Free-Tier Service Limits
- **Render Free:** 750 hrs/month, sleeps after 15 min of inactivity (~30–50s cold start).
- **OnlineCompiler.io Free:** 100,000 runs/month (UTC), 60 req/min, max 4 concurrent runs (hard-capped by AlgoTrail's quota guard).
- **MongoDB Atlas M0:** 512 MB shared storage.
- **Gmail SMTP:** ~500 emails/day standard personal sending limit.
