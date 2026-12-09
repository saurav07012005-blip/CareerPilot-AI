# Testing Report — CareerPilot AI

## 1. Test Strategy
Testing spans backend integration & security API tests (using `Vitest`, `Supertest`, and `mongodb-memory-server`), frontend component tests (`Vitest`, `@testing-library/react`, `jsdom`), and production bundle verification (`vite build`).

## 2. Observed Automated Test Execution

### Backend Integration & Security Suite (`backend/tests/api.test.js`)
Command: `npm --prefix "d:\resume analyzer\backend" test`
Observed Outcome: **20 / 20 tests passed (5.83s)**

Also verified:
- `npm --prefix "d:\resume analyzer\backend" run lint`: 0 errors (1 unused-var warning).
- Live server boot with `USE_IN_MEMORY_DB_FALLBACK=true` when primary MongoDB is unavailable: `/api/health` (200), `/api/v1/health/ready` (200), and seeded `POST /api/v1/auth/login` (200).

| Area | Verified Test Cases | Outcome |
|---|---|---|
| Health & Readiness | `/api/health` database status, `/api/v1/health/ready` unconfigured Judge0/SMTP checks | Passed |
| Auth & RBAC | Student registration, ignored `role: "admin"` escalation, duplicate email 409, opaque invalid login 401, admin login, unauthenticated 401, student→admin 403 | Passed |
| Profile & Dashboard | Profile update persistence, AI consent tracking, dashboard profile completion 100% | Passed |
| File Security | Spoofed executable (`MZ`) masquerading as `.pdf` rejected via magic-byte check | Passed |
| ATS & AI Guardrails | PDF text extraction (`pdfjs-dist`), reproducible 100-pt 11-criterion rubric, honest `unavailable` AI state when key unset, malformed AI JSON rejection (`AIProviderError`) | Passed |
| Ownership & PDF Export | Cross-student analysis isolation (404), analysis PDF stream (`%PDF-`), builder version PDF stream (`%PDF-`) | Passed |
| Job Matching | Matched vs. missing skill extraction and persistence | Passed |
| Mock Interviews | Session creation, answer scoring, completion persistence | Passed |
| Coding Practice | Question listing, bookmarking, honest unconfigured Judge0 submission handling (no local code execution) | Passed |
| Aptitude Quizzes | Answer key (`correctOption`) omitted on generation, accurate scoring & explanations on submit | Passed |
| Skill Gap & Roadmap | Assessment creation, task toggle, regeneration preserving completed tasks | Passed |
| Applications & Notifs | Stage transition `statusHistory`, interview reminder notification generation, mark-all-read | Passed |
| Career Assistant | Session creation, message persistence, honest offline fallback | Passed |
| Admin & Account Deletion | Admin job creation, integration toggle, `AdminAuditLog` persistence, cascading user account deletion | Passed |

### Frontend Component & Build Verification
- Command: `npm --prefix "d:\resume analyzer\frontend" test` -> **2 / 2 tests passed**
- Command: `npm --prefix "d:\resume analyzer\frontend" run build` -> **Production Vite build succeeded cleanly**

## 3. Known Limitations / Unconfigured External Live Providers in Local Env
- Live external Gemini API, Judge0 API, and SMTP delivery were tested via configured/unconfigured boundary checks and mock provider errors rather than live paid API credentials in this offline workspace.


## 4. Placement Practice Module Upgrade QA Results
- **Backend Automated Tests**: `npm --prefix "d:\resume analyzer\backend" test` -> **2 test files passed (`tests/api.test.js`: 20 tests, `tests/practiceUpgrade.test.js`: 7 tests = 27/27 passed)** covering:
  - Seeded bank minimums and category breakdowns (`274` Interview, `154` Coding across 21 topics, `336` Aptitude across 5 categories).
  - Coding problem JS reference solution validation across all sample + hidden test cases (`154/154` passed).
  - Aptitude pre-submit key stripping, over-limit rejection, non-repeating quiz generation, option-shuffle scoring accuracy, negative marking, auto-save/auto-submit, retry incorrect, and bookmarks.
  - Non-repeating interviews across sessions, company pattern labels, draft auto-save, `deterministic_fallback` evaluation, and admin CRUD RBAC + `AdminAuditLog`.
  - Coding hidden test/reference stripping, bookmarks/revisions/notes persistence, and safe unconfigured Judge0 execution guard.
  - Strict cross-user ownership isolation across interviews, quizzes, and coding notes/bookmarks.
  - HTTP-only refresh cookie rotation, refresh token revocation on logout, and cross-module persistence after logout and re-login.
- **Backend ESLint**: `npm --prefix "d:\resume analyzer\backend" run lint` -> **0 errors** (1 pre-existing unused-var warning in `resumeExtractorService.js`).
- **Frontend Component Tests**: `npm --prefix "d:\resume analyzer\frontend" test` -> **6 / 6 passed** (includes `LandingPage`, UI components, `MockInterviewPage`, `CodingPracticePage`, `AptitudePage`, and `AdminPage`).
- **Frontend Production Build**: `npm --prefix "d:\resume analyzer\frontend" run build` -> **Succeeded cleanly**.
