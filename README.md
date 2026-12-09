# CareerPilot AI — Smart Career & Placement Preparation Platform

CareerPilot AI is a full-stack, AI-assisted career and placement preparation platform built following **CareerPilot AI PRD v1.0**.

It integrates PDF/DOCX resume extraction, deterministic 100-point ATS compatibility scoring, multi-version resume building, job description matching, AI mock interviews (274 questions across 9 categories & 10 company tracks), LeetCode-style coding practice (154 problems across 21 DSA/SQL topics), timed aptitude assessments (336 validated MCQs across 5 categories), skill-gap roadmaps, 7-stage placement application tracking, career chat, notifications, and an RBAC-protected admin portal inside one persistent MongoDB-backed web application.

---

## Key Features

- **Authentication, Privacy & Security**: Student onboarding, `bcryptjs` password hashing (12 rounds), JWT access + rotating refresh tokens (HTTP-only cookie & bearer support), expiring password reset tokens, optional SMTP email verification, student/admin RBAC, personal data export, and cascading account deletion (`DELETE /api/v1/users/me`).
- **Resume Analyzer & Builder**: PDF/DOCX magic-byte verification and text extraction (`pdfjs-dist` + `mammoth`), deterministic 11-criterion 100-point ATS compatibility rubric with fresher fairness, optional Gemini AI structured review, score history comparison, `pdfkit` report export, and a 5-template Resume Builder with PDF export.
- **Job Description Matching & Jobs**: Paste or upload PDF/DOCX job descriptions against saved resumes or versions, review factual-preserving optimization suggestions, and browse curated/optional live job feeds.
- **AI Mock Interview Studio**: 274 categorized interview questions (`hr`, `programming_fundamentals`, `dsa`, `dbms_sql`, `operating_systems`, `computer_networks`, `software_engineering_web`, `project_based`, and 10 company tracks), non-repeating session selection, draft auto-save, pause/resume timer, and `gemini_ai` / explicit `deterministic_fallback` evaluation.
- **DSA & Coding Practice Workspace**: 154 original coding & SQL problems across 21 topics, `@uiw/react-codemirror` editor (`cpp`, `java`, `python`, `javascript`), 3-tier DSA roadmap, bookmarks, revision marks, personal notes, streaks, and isolated execution via Judge0 (never executes untrusted code on the main Node.js server).
- **Aptitude & Technical Assessment Center**: 336 unique questions (`quantitative`, `logical`, `verbal`, `data_interpretation`, `technical`), custom timed quizzes with shuffled questions/options, pre-submit key protection, negative marking, auto-save/auto-submit, post-submit detailed review, retry-incorrect, and weak/strong topic analytics.
- **Preparation & Operations**: Skill gap analyzer, phased learning roadmaps, 7-stage Kanban/List/Calendar application tracker, Career Assistant chat, deadline/interview notifications, and an Admin Portal (`/admin`) with `AdminAuditLog`.

---

## Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS, React Router v7, Lucide React, Recharts, CodeMirror (`@uiw/react-codemirror`), React Markdown
- **Backend**: Node.js 20+, Express.js (`/api/v1`), Mongoose (MongoDB / MongoDB Atlas), Zod, Multer, Helmet, Express Rate Limit, `pdfjs-dist`, Mammoth, PDFKit, `bcryptjs`, `jsonwebtoken`, Nodemailer, `@google/generative-ai`
- **Testing & QA**: Vitest, Supertest, `mongodb-memory-server`, React Testing Library, ESLint

---

## Project Folder Structure

```text
careerpilot-ai/
├── backend/
│   ├── src/
│   │   ├── config/          # Env loader, MongoDB/Atlas connector, logger
│   │   ├── controllers/     # Route handlers (auth, users, resumes, interviews, coding, aptitude, admin)
│   │   ├── middleware/      # JWT auth, RBAC role check, Zod validate, Multer upload, rate limiting, errors
│   │   ├── models/          # 21 Mongoose schemas with indexes & ownership fields
│   │   ├── providers/       # AI abstraction, Gemini provider, Judge0, SMTP, Job API adapters
│   │   ├── routes/          # Express /api/v1 modular routers
│   │   ├── seeds/           # Idempotent seeding & question banks (274 interview, 154 coding, 336 aptitude)
│   │   ├── services/        # Business logic & deterministic fallbacks
│   │   ├── utils/           # Response wrappers, crypto helpers, pagination, sanitization
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js           # Express application setup
│   │   └── server.js        # Server bootstrap & graceful shutdown
│   ├── tests/               # Supertest + Vitest integration & QA suites (27 tests)
│   ├── .env.example         # Backend environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Centralized Fetch API client with refresh token retry
│   │   ├── components/      # AppShell navigation, ProtectedRoute, reusable UI primitives
│   │   ├── context/         # AuthContext session management
│   │   ├── pages/           # 17 student, auth, and admin portal pages
│   │   └── tests/           # Frontend component & smoke tests (6 tests)
│   ├── .env.example         # Frontend environment variable template
│   ├── vercel.json          # SPA rewrite fallback rules for Vercel
│   ├── vite.config.js       # Vite configuration (dev port 5173)
│   └── package.json
├── docs/                    # SRS, API Docs, Database Docs, Architecture Diagrams, Testing & Deployment Guides
├── .gitignore
├── package.json             # Root workspace convenience scripts
└── render.yaml              # Render deployment blueprint
```

---

## Installation & Local Development

### 1. Prerequisites
- **Node.js 20+**
- **MongoDB** (local daemon or MongoDB Atlas cluster URI; or set `USE_IN_MEMORY_DB_FALLBACK=true` in `backend/.env` for offline local evaluation)

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy the `.env.example` templates:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Never commit `.env` files or real credentials. Required backend keys in `backend/.env`:
- `NODE_ENV=development`
- `PORT=5000`
- `CLIENT_ORIGIN=http://localhost:5173`
- `MONGODB_URI=mongodb://127.0.0.1:27017/careerpilot_dev` *(or your MongoDB Atlas `mongodb+srv://...` string)*
- `JWT_SECRET`, `JWT_REFRESH_SECRET` *(32+ character random strings)*
- Optional providers: `GEMINI_API_KEY`, `JUDGE0_API_URL` / `JUDGE0_API_KEY`, `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`, `JOB_API_PROVIDER` / `JOB_API_URL` / `JOB_API_KEY`

Frontend key in `frontend/.env`:
- `VITE_API_BASE_URL=http://localhost:5000/api/v1`

### 4. Seed & Run Locally
```bash
npm run seed          # Optional: backend auto-seeds idempotently in development
npm run dev:backend   # Starts Express API on http://localhost:5000
npm run dev:frontend  # Starts Vite dev server on http://localhost:5173
```

### 5. Run Tests & Production Build
```bash
npm test              # Runs backend (27 tests) + frontend (6 tests)
npm --prefix backend run lint
npm run build:frontend
```

---

## Production Deployment (Vercel + Render + MongoDB Atlas)

1. **MongoDB Atlas**:
   - Create a cluster, create a database user, allow network access for Render, and copy the `mongodb+srv://...` connection string.
2. **Backend on Render**:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
   - Set `NODE_ENV=production`, `COOKIE_SECURE=true`, `MONGODB_URI`, strong `JWT_SECRET` & `JWT_REFRESH_SECRET`, `CLIENT_ORIGIN=https://<your-vercel-domain>.vercel.app`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, and optional `GEMINI_API_KEY` / `JUDGE0_*` / `SMTP_*`.
3. **Frontend on Vercel**:
   - Root Directory: `frontend`
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`
   - SPA fallback routing is handled via [frontend/vercel.json](frontend/vercel.json).

---

## API Endpoint Overview (`/api/v1`)

| Prefix | Purpose |
|---|---|
| `/api/health`, `/api/v1/health/ready` | Liveness and database/provider readiness checks |
| `/api/v1/auth/*` | Registration, login, HTTP-only cookie refresh, logout, password reset, email verification |
| `/api/v1/users/*` | Profile read/update, password change, JSON data export, cascading account deletion |
| `/api/v1/dashboard` | Personalized KPI summary, charts, setup checklist, activity feed |
| `/api/v1/resumes/*`, `/api/v1/analyses/*` | PDF/DOCX upload, ATS scoring, Gemini feedback, history compare, PDF reports |
| `/api/v1/resume-versions/*` | Multi-version structured Resume Builder, duplication, AI phrasing, PDF export |
| `/api/v1/job-matches/*`, `/api/v1/jobs/*` | JD upload/paste matching, factual section optimization, job browsing |
| `/api/v1/interviews/*` | Categorized mock interview bank, non-repeating sessions, draft/timer/evaluation |
| `/api/v1/coding/*` | Paginated 154-problem bank, DSA roadmap, notes/bookmarks/revisions, Judge0 runner |
| `/api/v1/aptitude/*` | 336-question bank, available count check, custom timed tests, review & analytics |
| `/api/v1/skills/*`, `/api/v1/roadmaps/*` | Role skill-gap assessments and persistent learning roadmaps |
| `/api/v1/applications/*`, `/api/v1/chats/*`, `/api/v1/notifications/*`, `/api/v1/resources/*` | 7-stage tracker, AI career chat, reminders, curated resources & reporting |
| `/api/v1/admin/*` | Strict admin RBAC analytics, user moderation, content CRUD, flags & `AdminAuditLog` |

Full technical documentation is available in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md), [docs/DATABASE_DOCUMENTATION.md](docs/DATABASE_DOCUMENTATION.md), [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md), and [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md).
