# AlgoVision AI — Project Plan

**Product Name:** AlgoVision AI  
**Tagline:** *Learn. Visualize. Code. Master Algorithms.*  
**Origin:** Evolution of `dp-visualizer` (preserved on git branch `backup/dp-visualizer-original`)

---

## 1. Executive Summary

AlgoVision AI transforms the existing static `dp-visualizer` prototype into a production-ready, full-stack, AI-powered interactive Data Structures and Algorithms (DSA) learning platform. Students will be able to explore curated DSA topics, step forward and backward through deterministic algorithm dry runs with custom inputs, inspect synchronized source code and memory/variable state, write and execute real code against test cases in an integrated Monaco playground, receive context-aware guidance from an AI coding tutor, and track genuine learning progress, bookmarks, and revision lists backed by MongoDB Atlas.

---

## 2. Baseline Analysis of Existing `dp-visualizer`

### 2.1 Existing Files & Functionality
| File | Role | Current Behavior |
| :--- | :--- | :--- |
| `index.html` | Entry HTML | Static page with algorithm `<select>` (`fib`, `knapsack`, `lcs`), 3 generic `<input>` fields, a `Visualize` button, and `#grid` container. |
| `style.css` | Styling | Dark slate (`#0f172a`) theme, fixed `50px × 50px` `.cell` boxes, `.active` (orange) and `.done` (green) states. |
| `script.js` | DOM & Controller | `create1D`, `create2D`, `update1D`, `update2D`, and `start()` parsing inputs and dispatching async runners. |
| `fibonacci.js` | Algorithm | `runFibonacci(n, update)` — 1D bottom-up DP with 500ms `sleep` intervals. |
| `knapsack.js` | Algorithm | `runKnapsack(weights, values, W, update)` — 0/1 Knapsack 2D bottom-up DP with 300ms `sleep` intervals. |
| `lcs.js` | Algorithm | `runLCS(a, b, update)` — Longest Common Subsequence 2D bottom-up DP with 300ms `sleep` intervals. |
| `sleep.js` | Utility | `sleep(ms)` Promise wrapper around `setTimeout`. |

### 2.2 Identified Bugs, Limitations & Technical Debt
1. **No Build Tooling, Types, or Tests:** Pure global-script `<script>` tags with no `package.json`, TypeScript, bundler, linter, or test suite.
2. **Tightly Coupled Execution & Rendering:** Algorithms directly invoke DOM-mutating callbacks (`update1D`, `update2D`) and `await sleep(...)`, making pause, rewind, step-by-step dry runs, speed adjustment, and unit testing impossible.
3. **Concurrency / Race Conditions:** Clicking `Visualize` repeatedly launches overlapping `async` loops that mutate `#grid` simultaneously.
4. **Missing Input Validation & Crash Risks:**
   - Negative or empty `n` in Fibonacci causes `RangeError: Invalid array length` or `NaN` behavior.
   - Empty or mismatched `weights`/`values` in Knapsack or negative weights cause out-of-bounds reads (`NaN`).
   - Large inputs overflow the viewport without scrolling or responsive sizing.
5. **Incomplete Visual Feedback:** `update2D` never applies `.done` styling; `update1D` assumes `dp[i] !== 0` means done; no row/column headers, no backtracking/solution path highlighting, no variable watch, and no synchronized code view.
6. **Accessibility Gaps:** Missing `<label>` associations, `aria-live` status announcements, keyboard controls, and focus indicators.

---

## 3. Target Product Capabilities

1. Professional landing page
2. Interactive DSA learning dashboard
3. Topic-wise algorithm and problem library
4. Visual problem explanations
5. Interactive algorithm animations
6. Step-by-step dry runs with custom inputs
7. Synchronized source-code highlighting
8. Variable tracking and memory visualization
9. Multiple solution approaches
10. Time and space complexity explanations
11. Integrated coding playground
12. Real code execution and test cases
13. Context-aware AI coding tutor
14. User authentication
15. Personalized learning progress
16. Bookmarks and revision lists
17. Responsive design
18. Production deployment

---

## 4. Phased Implementation Plan

### Phase 0: Repository Audit & Architecture Foundation (Current Phase)
- **Dependencies:** None.
- **Deliverables:**
  - Git initialization and `backup/dp-visualizer-original` preservation branch.
  - `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `ALGORITHM_CATALOG.md`, `IMPLEMENTATION_TRACKER.md`.
  - `.gitignore` and `.env.example`.
- **Acceptance Criteria:** Original files preserved intact; all 4 architecture/planning docs reviewed and complete; environment variable contract defined.
- **Testing Requirements:** Verify git history/branch integrity and confirm original `index.html` remains untouched.

### Phase 1: Frontend Foundation & Deterministic Visualization Engine
- **Dependencies:** Phase 0.
- **Deliverables:**
  - Initialize `apps/web` with React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, and Vitest.
  - Implement `packages/algo-engine` (or `src/engine/`) with immutable `StepFrame` trace generation, `AlgorithmDefinition` registry, and playback controller (Play, Pause, Step Forward, Step Backward, Reset, Scrub, Speed).
  - Migrate and upgrade the 3 baseline algorithms (`Fibonacci`, `0/1 Knapsack`, `LCS`) with input validation (Zod), multiple approaches (Recursive/Memoized/Tabulated where applicable), synchronized code line highlighting, variable watch panel, and DP table axis headers + solution backtracking.
- **Acceptance Criteria:**
  - Zero race conditions on rapid play/reset/input changes.
  - All 3 baseline algorithms pass deterministic frame-generation tests and edge-case validation.
  - Responsive layout works on desktop and mobile viewports.
- **Testing Requirements:** Vitest unit tests for trace generators, input validators, and playback reducer/store; React Testing Library tests for player controls.

### Phase 2: Algorithm Library Expansion & Multi-Visualizer Renderers
- **Dependencies:** Phase 1.
- **Deliverables:**
  - Topic-wise DSA Library UI with search, difficulty/topic filters, and original problem descriptions.
  - Dedicated visualizers using D3.js / React Flow / Framer Motion:
    - `ArrayPointerRenderer` (arrays, pointers, sliding window, sorting bars).
    - `TreeRenderer` (binary trees, recursion call trees).
    - `GraphRenderer` (nodes, weighted/unweighted edges, BFS/DFS/Dijkstra states).
    - `LinearStructureRenderer` (linked lists, stacks, queues).
  - Complexity analysis cards (Time/Space per approach) and visual problem explanation tabs.
  - Expand catalog to 20+ core algorithms across DP, Arrays, Sorting, Linked Lists, Stacks/Queues, Trees, and Graphs.
- **Acceptance Criteria:** Adding a new algorithm requires only adding a module + registry entry without modifying player/shell components.
- **Testing Requirements:** Vitest trace assertions for every new algorithm module; component snapshot/render tests for each renderer type.

### Phase 3: Integrated Coding Playground & Real Code Execution
- **Dependencies:** Phase 1 (can run in parallel with late Phase 2).
- **Deliverables:**
  - Monaco Editor integration with language selector (JavaScript/TypeScript, Python, C++, Java), starter templates, and reset-to-template.
  - Backend execution proxy (`/api/execute`) integrating Judge0 (self-hosted or RapidAPI/Judge0 CE) with strict timeouts, memory limits, and sanitized output.
  - Test-case runner supporting sample test cases, custom stdin input, stdout/stderr display, and runtime/memory metrics.
- **Acceptance Criteria:** Users can edit code, run against test cases, and see real pass/fail verdicts and execution metrics without exposing Judge0 keys to the client.
- **Testing Requirements:** Integration tests for `/api/execute` (mocked Judge0 in CI + live smoke test), input size/timeout validation tests.

### Phase 4: Backend API, MongoDB Atlas & JWT Authentication
- **Dependencies:** Phase 0 (API skeleton can start alongside Phase 3).
- **Deliverables:**
  - `apps/api` (Node.js + Express.js + TypeScript + MongoDB Atlas via Mongoose).
  - Secure JWT authentication: registration, login, logout, refresh token rotation (HTTP-only cookies + short-lived access token), password hashing (`argon2` or `bcryptjs`).
  - Zod request validation, Helmet security headers, CORS allowlist, rate limiting, and structured error handling.
  - Endpoints for user profile, submissions, progress, bookmarks, and revision lists.
- **Acceptance Criteria:** No hardcoded stats; all user data persists in MongoDB Atlas; protected routes reject unauthenticated/invalid tokens with `401`.
- **Testing Requirements:** Vitest/Supertest API integration tests against an isolated test DB (or MongoDB Memory Server) covering auth flows, validation errors, and CRUD endpoints.

### Phase 5: Context-Aware AI Coding Tutor
- **Dependencies:** Phase 3 & Phase 4.
- **Deliverables:**
  - Backend `/api/ai/tutor` endpoint integrating Gemini or OpenAI API with server-side key management and per-user rate limiting.
  - Context builder injecting: current problem/algorithm metadata, active approach, current `StepFrame` (variables, line number, explanation), user's Monaco code, and latest execution error/test failure.
  - Guided Socratic tutor UI drawer/panel with quick prompts ("Explain this step", "Why is my code failing?", "Suggest optimization") and progressive hints.
- **Acceptance Criteria:** AI responses reference the user's actual step/code context; API keys never reach the browser; graceful fallback/error UI when quota or network fails.
- **Testing Requirements:** Unit tests for context prompt assembly and response sanitization; mocked LLM integration tests.

### Phase 6: Personalized Dashboard, Bookmarks, Revision Lists & Landing Page
- **Dependencies:** Phase 2, Phase 4, Phase 5.
- **Deliverables:**
  - Professional Landing Page (`/`): Hero, interactive live mini-visualizer preview, feature highlights, topic overview, and CTAs.
  - Learning Dashboard (`/dashboard`): Real DB-computed topic mastery, solved/visualized counts, recent activity, and recommended next problems.
  - Bookmarks & Custom Revision Lists (`/revision`): Create lists, tag problems, mark confidence/review status.
- **Acceptance Criteria:** Zero hardcoded or mocked dashboard numbers; empty states guide new users; every button performs a real action.
- **Testing Requirements:** Integration tests for progress aggregation queries and bookmark/revision list mutations.

### Phase 7: E2E Testing, Accessibility, Security Hardening & Production Deployment
- **Dependencies:** Phases 1–6.
- **Deliverables:**
  - Playwright E2E test suite covering critical user journeys (landing -> visualizer dry run -> code execution -> auth -> bookmark -> AI tutor).
  - Accessibility audit (keyboard navigation, ARIA labels, contrast, reduced-motion support).
  - Production deployment pipeline (Frontend on Vercel, Backend on Render/Fly.io/Railway, MongoDB Atlas, CI workflow with GitHub Actions).
- **Acceptance Criteria:** All Vitest + Playwright tests pass; Lighthouse Accessibility >= 90; zero exposed secrets; live production URLs verified.
- **Testing Requirements:** Full Vitest + Playwright CI run against production-like build.

---

## 5. Risk Register & Mitigations

| Risk | Impact | Likelihood | Mitigation |
| :--- | :--- | :--- | :--- |
| **Judge0 rate limits / cold starts** | High | Medium | Abstract execution behind an `ExecutionProvider` interface; add request queuing, per-user rate limits, and clear timeout/retry UI. |
| **LLM API cost / latency / prompt injection** | High | Medium | Enforce strict token caps, server-side rate limiting, structured system prompts, and sanitize user code/inputs before prompt interpolation. |
| **Scope creep across 20+ algorithms** | High | High | Build the `AlgorithmDefinition` + `StepFrame` engine first; ship 3–5 flagship algorithms end-to-end before scaling the catalog. |
| **Browser performance on large graphs/DP tables** | Medium | Medium | Enforce sensible input bounds per algorithm, virtualize/scroll large 2D grids, and memoize SVG/D3 renders. |
| **JWT / Auth security misconfigurations** | High | Low | Use HTTP-only `SameSite` cookies for refresh tokens, short-lived access tokens, Zod validation, and Helmet/CORS strict origins. |
