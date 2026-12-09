# Software Requirements Specification (SRS) — CareerPilot AI v1.0

## 1. Purpose & Scope
CareerPilot AI is a unified web application helping college students assess placement readiness, analyze and build truthful resumes, match job descriptions, practice mock interviews, solve DSA and aptitude questions, track job applications, and follow personalized skill roadmaps.

## 2. Actors & Access Roles
| Actor | Description | Permissions |
|---|---|---|
| **Guest / Visitor** | Unauthenticated user | View public landing page (`/`), register as student (`/register`), sign in (`/login`), request/complete password reset. |
| **Student** | Authenticated candidate (`role: 'student'`) | Full CRUD restricted strictly to own resumes, analyses, versions, matches, interviews, coding submissions, quiz results, roadmaps, applications, chats, notifications, and account settings. |
| **Administrator** | Provisioned platform operator (`role: 'admin'`) | Access `/admin` analytics (aggregated only), manage student account status, CRUD jobs/coding/aptitude/resources, moderate reported content, toggle integration flags, inspect `AdminAuditLog`. Cannot register via public signup. |

## 3. Functional Requirements Summary
- **AUTH-01 to AUTH-08**: Unique email registration, bcrypt password hashing (cost 12), signed JWT access + rotating refresh tokens, 401/403 route protection, single-use SHA-256 hashed password reset tokens, optional SMTP email verification, profile editing, JSON data export, and cascading account deletion.
- **DASH-01 to DASH-06**: Profile completion checklist, persisted KPI metrics, upcoming interview/deadline dates, recent activity feed, and Recharts visualizations with explicit empty states when data is absent.
- **RES-01 to RES-09**: PDF/DOCX upload with extension, MIME, magic-byte (`%PDF-` / `PK\x03\x04`) and file size validation; `pdfjs-dist` + `mammoth` extraction; readable-text check; deterministic 100-point 11-criterion rubric with fresher fairness; Gemini structured feedback behind `AIProvider`; history, comparison, and `pdfkit` report export.
- **MATCH-01 to MATCH-07**: Paste or upload JD, extract required/preferred skills, compute overall/skills/experience/education/keyword match, review-required section optimization, and saved match history.
- **BUILDER-01 to BUILDER-07**: Multiple documents/versions, 5 ATS-friendly templates, live preview, repeatable reordering, factual AI phrasing helper, selectable-text PDF export.
- **JOB-01 to JOB-06**: Search/filter admin-curated & clearly flagged `isDemo` listings, explainable profile skill match, optional external job API adapter.
- **INT-01 to INT-08**: Role/company/type/difficulty/count configuration, timed question runner, pause/resume/skip, optional browser STT/TTS, 5-dimension evaluation without emotion/personality inference.
- **CODE-01 to CODE-06**: Topic/difficulty filtering, daily challenge, streaks, bookmarks, CodeMirror editor (C++/Java/Python/JS), isolated Judge0 execution with clear disabled state when unconfigured.
- **APT-01 to APT-05**: Quant/Logical/Verbal MCQs labeled as original practice content, timed quizzes, verified server-side answer-key scoring, explanations, topic-wise accuracy.
- **SKILL-01 to ROAD-03**: Role skill gap assessment, phased roadmap generation, task completion toggles, and regeneration preserving completed tasks.
- **APP-01 to APP-05**: 7-status Kanban, List, and Calendar views, status change history, upcoming reminders, and application statistics.
- **CHAT-01 to CHAT-05**: Persistent career assistant conversations, optional profile context, markdown rendering, copy/regenerate, honest unavailable fallback, non-guarantee disclaimer.
- **ADMIN-01 to NOTIF-03**: Real database aggregates, content CRUD, `AdminAuditLog`, in-app notifications, mark-all-read, and opt-in SMTP email delivery.

## 4. Non-Functional Requirements
- **Security**: Helmet headers, CORS origin whitelist, Zod validation, NoSQL operator stripping, rate limiting (general, auth, AI), private upload directory outside static web root, untrusted document prompt isolation.
- **Reliability**: Standardized `{ success, data, meta }` / `{ success: false, error, requestId }` envelopes, timeouts and bounded retries for AI/external HTTP calls, `/api/health` and `/api/v1/health/ready`.
- **Accessibility & UX**: Dark navy/charcoal SaaS palette, keyboard focus rings, ARIA labels, loading skeletons, confirmation dialogs for destructive actions, `prefers-reduced-motion` support.
