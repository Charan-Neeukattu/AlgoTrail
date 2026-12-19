# AlgoVision AI — System Architecture

## 1. Architectural Principles

1. **Deterministic Visualization Engine:** Algorithms never touch the DOM or call `sleep()`. They run as pure functions that emit an immutable `VisualizationTrace` (`StepFrame[]`), enabling instant stepping, rewinding, scrubbing, speed changes, and deterministic unit testing.
2. **Modular Plugin-Style Algorithm Catalog:** Every algorithm is a self-contained module implementing a standard `AlgorithmDefinition` contract. Adding a new algorithm requires zero changes to the player, UI shell, or renderer framework.
3. **Strict Client/Server Security Boundary:** All secrets (JWT signing keys, MongoDB URI, Gemini/OpenAI keys, Judge0 API keys) live exclusively in the Express backend.
4. **No Fake Data:** Every dashboard metric, progress bar, bookmark, and test verdict reflects real persisted state or real execution output.

---

## 2. High-Level System Diagram

```mermaid
flowchart TB
    subgraph Client["Frontend SPA (React + TypeScript + Vite)"]
        UI["Landing / Dashboard / Library (Tailwind + shadcn/ui)"]
        Player["Visualizer Player & Controls (Framer Motion)"]
        Renderers["Renderers: 1D/2D Grid, Array, Tree/Graph (D3 / React Flow)"]
        Engine["Deterministic Algo Engine (StepFrame Generator)"]
        Editor["Coding Playground (Monaco Editor)"]
        TutorUI["Context-Aware AI Tutor Drawer"]
    end

    subgraph Server["Backend API (Node.js + Express + TypeScript)"]
        Gateway["Express Router + Zod Validation + Rate Limiter"]
        AuthSvc["Auth Service (JWT + Argon2/Bcrypt)"]
        ProgressSvc["Progress, Bookmarks & Revision Service"]
        ExecProxy["Code Execution Proxy"]
        AISvc["AI Tutor Context & Prompt Service"]
    end

    subgraph External["External Services & Persistence"]
        DB[("MongoDB Atlas")]
        Judge0["Judge0 Execution Sandbox"]
        LLM["Gemini / OpenAI API"]
    end

    UI --> Player
    Player --> Engine
    Player --> Renderers
    Editor --> Gateway
    TutorUI --> Gateway
    UI --> Gateway

    Gateway --> AuthSvc
    Gateway --> ProgressSvc
    Gateway --> ExecProxy
    Gateway --> AISvc

    AuthSvc --> DB
    ProgressSvc --> DB
    ExecProxy --> Judge0
    AISvc --> LLM
```

---

## 3. Target Repository Structure

```text
algovision-ai/
├── apps/
│   ├── web/                          # React + TypeScript + Vite frontend
│   │   ├── src/
│   │   │   ├── app/                  # Router, providers, layouts
│   │   │   ├── pages/                # Landing, Dashboard, Library, Workspace, Auth, Revision
│   │   │   ├── components/
│   │   │   │   ├── ui/               # shadcn/ui primitives
│   │   │   │   ├── visualizer/       # PlayerControls, CodeSyncPanel, VariableWatch, Renderers
│   │   │   │   ├── playground/       # MonacoEditorWrapper, TestCasePanel, OutputConsole
│   │   │   │   └── tutor/            # AITutorDrawer, PromptChips
│   │   │   ├── hooks/                # usePlayback, useAuth, useExecution
│   │   │   ├── services/             # Typed API client (fetch/axios)
│   │   │   └── store/                # Zustand playback & auth state
│   │   └── tests/                    # Vitest + Playwright E2E
│   └── api/                          # Node.js + Express + TypeScript backend
│       ├── src/
│       │   ├── config/               # Env validation (Zod), DB connection
│       │   ├── middleware/           # authGuard, validate, rateLimit, errorHandler
│       │   ├── models/               # Mongoose schemas
│       │   ├── routes/               # /auth, /progress, /bookmarks, /execute, /ai
│       │   ├── services/             # Business logic, Judge0 adapter, LLM adapter
│       │   └── index.ts
│       └── tests/                    # Supertest + Vitest API tests
├── packages/
│   └── algo-engine/                  # Shared deterministic algorithm engine & catalog
│       ├── src/
│       │   ├── types.ts              # StepFrame, VisualState, AlgorithmDefinition
│       │   ├── registry.ts           # Central algorithm registry
│       │   ├── validators/           # Zod input schemas per algorithm
│       │   └── algorithms/           # dp/, arrays/, sorting/, trees/, graphs/, linear/
│       └── tests/                    # Pure unit tests for every algorithm trace
├── .env.example
├── package.json                      # Workspace root (npm/pnpm workspaces)
└── docs/ (or root *.md)
```

---

## 4. Visualization Engine Design (`packages/algo-engine`)

### 4.1 Core Data Contract
Each algorithm exposes one or more **approaches** (e.g., `memoization`, `tabulation`, `space-optimized`). Running an approach with validated user input synchronously produces a `VisualizationTrace`:

```ts
export type VisualizerKind =
  | 'grid1d'
  | 'grid2d'
  | 'array'
  | 'tree'
  | 'graph'
  | 'linked-list'
  | 'stack-queue';

export interface StepFrame<TVisual = unknown> {
  stepIndex: number;
  lineNumber: number;                // 1-based line in active approach's display code
  explanation: string;               // Human-readable dry-run narration
  variables: Record<string, unknown>; // Live variable watch (i, j, w, mid, etc.)
  memory?: {
    callStack?: Array<{ fn: string; args: Record<string, unknown> }>;
    auxiliary?: Record<string, unknown>;
  };
  visualState: TVisual;              // Typed snapshot for the target renderer
  highlights: {
    active?: string[];               // Currently evaluating cell/node IDs
    comparing?: string[];            // Dependencies being read (e.g., dp[i-1][w])
    updated?: string[];              // Newly written cell/node IDs
    done?: string[];                 // Finalized elements
    solutionPath?: string[];         // Backtracked optimal path
  };
}
```

### 4.2 Why This Solves Legacy `dp-visualizer` Issues
- **Instant Time-Travel:** Stepping backward (`stepIndex - 1`) or scrubbing a slider simply renders `trace.frames[stepIndex]`.
- **Zero Race Conditions:** Playback is a single `requestAnimationFrame` / `setInterval` timer advancing `stepIndex` in Zustand state; resetting or changing inputs discards the old trace immediately.
- **Synchronized Code & Memory:** Every `StepFrame` carries `lineNumber` and `variables`, driving the highlighted code line and memory/variable inspector in lockstep.

---

## 5. Backend & Security Architecture (`apps/api`)

### 5.1 Authentication Flow
- **Passwords:** Hashed with `bcryptjs` (cost >= 12) or `argon2`.
- **Tokens:**
  - Short-lived **JWT Access Token** (15m) sent in `Authorization: Bearer <token>`.
  - Long-lived **JWT Refresh Token** (7d) stored in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie, rotated on `/api/auth/refresh`.
- **Validation:** Every request body/query/param validated via `zod` middleware before reaching controllers.

### 5.2 MongoDB Atlas Collections
| Collection | Key Fields | Purpose |
| :--- | :--- | :--- |
| `users` | `email`, `name`, `passwordHash`, `role`, `createdAt` | Account identity |
| `user_progress` | `userId`, `algorithmId`, `status` (`visualized`/`solved`), `lastApproach`, `updatedAt` | Real learning progress & dashboard metrics |
| `bookmarks` | `userId`, `algorithmId`, `notes`, `createdAt` | Quick-access saved problems |
| `revision_lists` | `userId`, `title`, `description`, `items[]` (`algorithmId`, `confidence`, `lastReviewedAt`) | Personalized revision collections |
| `submissions` | `userId`, `algorithmId`, `language`, `code`, `verdict`, `runtimeMs`, `memoryKb`, `createdAt` | Coding playground history |
| `ai_sessions` | `userId`, `algorithmId`, `messages[]`, `createdAt` | Context-aware tutor conversation history |

### 5.3 Code Execution Proxy (`/api/execute`)
- Accepts `{ algorithmId, language, sourceCode, customInput? }`.
- Server fetches canonical test cases for `algorithmId` (or runs `customInput`), submits to **Judge0** with strict CPU time (`<= 2s`) and memory (`<= 128MB`) limits, and returns normalized `{ status, stdout, stderr, testResults[], runtimeMs, memoryKb }`.

### 5.4 Context-Aware AI Tutor (`/api/ai/tutor`)
- Accepts `{ algorithmId, approachId, currentStepFrame, userCode, executionError?, userMessage }`.
- Constructs a bounded system prompt instructing the LLM (Gemini / OpenAI) to act as a Socratic DSA tutor: explain the current state, diagnose bugs in `userCode` or `executionError`, and give progressive hints without dumping complete copy-paste solutions unless explicitly requested.
