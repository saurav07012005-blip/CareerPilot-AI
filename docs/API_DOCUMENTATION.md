# API Documentation — CareerPilot AI (`/api/v1`)

All endpoints (except `/api/health`) are mounted under `/api/v1`.
Protected endpoints require either an HTTP-only `cp_access_token` cookie or `Authorization: Bearer <jwt>` header.

## Standard Response Envelopes
- **Success**: `{ "success": true, "data": ..., "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 } }`
- **Error**: `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] }, "requestId": "..." }`

## Endpoint Reference

### Health & Readiness
- `GET /api/health` — Liveness + MongoDB status
- `GET /api/v1/health/ready` — Readiness + non-secret status of `database`, `ai`, `judge0`, `smtp`, `jobApi`

### Authentication (`/api/v1/auth`)
- `POST /auth/register` — Register student account (always sets `role: 'student'`)
- `POST /auth/login` — Authenticate and receive access token + HTTP-only cookies
- `POST /auth/refresh` — Rotate single-use refresh token and issue new access token
- `POST /auth/logout` — Revoke refresh token and clear cookies
- `GET /auth/me` — Get authenticated user profile + completion metrics
- `POST /auth/forgot-password` — Generate single-use 30-min reset token (emailed only if SMTP configured)
- `POST /auth/reset-password` — Consume single-use reset token and update password
- `POST /auth/verify-email` — Verify email token when SMTP is configured

### User Profile & Privacy (`/api/v1/users`)
- `GET /users/me` — Fetch profile
- `PATCH /users/me` — Update onboarding fields and privacy/notification preferences
- `PATCH /users/me/password` — Change password
- `GET /users/me/export` — Export all user-owned data as JSON
- `DELETE /users/me` — Confirm email + password to cascade-delete user and all data/files

### Dashboard (`/api/v1/dashboard`)
- `GET /dashboard` — Aggregated metrics, checklist, upcoming events, and chart series from user records

### Resumes & Analyses (`/api/v1/resumes`, `/api/v1/analyses`)
- `POST /resumes` — Multipart upload (`file`: PDF/DOCX, `title`, `targetRole`)
- `GET /resumes` / `GET /resumes/:id` / `PATCH /resumes/:id` / `DELETE /resumes/:id`
- `POST /resumes/:id/analyze` — Compute 100-pt deterministic ATS score + optional Gemini review
- `GET /analyses` / `GET /analyses/compare?firstId=...&secondId=...` / `GET /analyses/:id` / `DELETE /analyses/:id`
- `PATCH /analyses/:id/recommendations/:recId` — Accept, dismiss, or edit recommendation
- `GET /analyses/:id/report` — Stream PDF report matching saved analysis

### Resume Builder (`/api/v1/resume-versions`)
- `GET /resume-versions` / `POST /resume-versions` / `GET /resume-versions/:id` / `PATCH /resume-versions/:id` / `DELETE /resume-versions/:id`
- `POST /resume-versions/:id/duplicate` — Clone version
- `POST /resume-versions/improve-text` — Factual-preserving wording suggestion
- `GET /resume-versions/:id/pdf` — Export printable selectable-text PDF

### Job Matching & Jobs (`/api/v1/job-matches`, `/api/v1/jobs`)
- `POST /job-matches` — Match pasted or uploaded JD against saved resume/version
- `GET /job-matches` / `GET /job-matches/:id`
- `POST /job-matches/:id/optimize` / `PATCH /job-matches/:id/optimize/:sectionId`
- `GET /jobs` / `GET /jobs/:id` — Search/filter listings with explainable profile match score

### Mock Interviews (`/api/v1/interviews`)
- `POST /interviews` / `GET /interviews` / `GET /interviews/:id`
- `POST /interviews/:id/answer` / `PATCH /interviews/:id/state` / `POST /interviews/:id/complete`

### Coding & Aptitude (`/api/v1/coding`, `/api/v1/aptitude`)
- `GET /coding/questions` / `GET /coding/questions/:idOrSlug` / `POST /coding/questions/:id/bookmark`
- `POST /coding/submissions` / `GET /coding/submissions`
- `GET /aptitude/questions` / `POST /aptitude/quizzes` / `POST /aptitude/quizzes/:id/submit` / `GET /aptitude/results`

### Skills, Roadmaps, Applications, Chat, Notifications
- `POST /skills/assessments` / `GET /skills/assessments`
- `POST /roadmaps` / `GET /roadmaps` / `PATCH /roadmaps/:id/tasks/:taskId`
- `GET /applications` / `POST /applications` / `PATCH /applications/:id` / `DELETE /applications/:id`
- `GET /chats` / `POST /chats` / `GET /chats/:id` / `PATCH /chats/:id` / `DELETE /chats/:id` / `POST /chats/:id/messages` / `POST /chats/:id/regenerate`
- `GET /notifications` / `PATCH /notifications/:id/read` / `POST /notifications/read-all` / `POST /notifications/sync-reminders`

### Admin Portal (`/api/v1/admin` — Admin role only)
- `GET /admin/analytics`, `GET /admin/users`, `PATCH /admin/users/:id`
- CRUD `/admin/jobs`, `/admin/coding-questions`, `/admin/aptitude-questions`, `/admin/resources`
- `GET /admin/reports`, `PATCH /admin/reports/:id`
- `GET /admin/integrations`, `PATCH /admin/integrations`
- `GET /admin/audit-logs`


## Placement Practice Module Upgrade Endpoints (`/api/v1`)

### Mock Interviews (`/api/v1/interviews`)
- `GET /interviews/meta` — Category counts (9 categories), company tracks (10 companies), and difficulty counts.
- `GET /interviews/questions` — Paginated interview question bank browse/filter endpoint.
- `POST /interviews` — Generates session prioritizing unseen questions (`UserPracticeProgress`) and resume/project grounding for `project_based`.
- `PATCH /interviews/:id/draft` — Auto-saves `draftAnswers`, `currentQuestionIndex`, and `elapsedSeconds`.
- `POST /interviews/:id/answer` — Evaluates submitted answer (`gemini_ai` or explicit `deterministic_fallback`).
- `PATCH /interviews/:id/state` — Pause/resume interview timer state.
- `POST /interviews/:id/complete` — Auto-evaluates drafted answers, scores session, and sets `recommendedNextDifficulty`.

### Coding Practice (`/api/v1/coding`)
- `GET /coding/meta` — Problem totals, 21 topic counts, difficulty breakdown, streak days, and 3-tier DSA Learning Roadmap progress.
- `GET /coding/random` — Random active coding problem with optional difficulty/topic filter.
- `GET /coding/questions/:idOrSlug` — Strips hidden test cases and `referenceSolutions`; injects user bookmark/revision/note/solved status.
- `POST /coding/questions/:id/bookmark` — Toggle bookmark in `UserPracticeProgress`.
- `POST /coding/questions/:id/revision` — Toggle revision mark in `UserPracticeProgress`.
- `PATCH /coding/questions/:id/notes` — Save per-user personal notes for a problem.
- `POST /coding/submissions` — Runs sample tests (`mode: "run"`) or full tests (`mode: "submit"`) via isolated Judge0 API; never runs arbitrary code on the main Node.js server.

### Aptitude Practice (`/api/v1/aptitude`)
- `GET /aptitude/meta` — Totals across 5 categories (`quantitative`, `logical`, `verbal`, `data_interpretation`, `technical`) and topic matrix.
- `GET /aptitude/available-count` — Exact count of matching active questions for current filter selection.
- `POST /aptitude/questions/:id/bookmark` — Toggle aptitude question bookmark in `UserPracticeProgress`.
- `POST /aptitude/quizzes` — Generates timed test with shuffled unique questions and shuffled options (rejects counts exceeding available pool; omits answer keys).
- `PATCH /aptitude/quizzes/:id/progress` — Auto-saves `draftResponses`, `markedForReviewIds`, and elapsed duration.
- `POST /aptitude/quizzes/:id/submit` — Maps displayed shuffled indices to canonical keys, applies optional negative marking, supports `autoSubmitted`, and returns post-submit `detailedReview`.
- `POST /aptitude/quizzes/:id/retry-incorrect` — Creates targeted quiz from incorrect and unattempted questions of a completed attempt.

### Admin Interview Question CRUD (`/api/v1/admin`)
- `POST /admin/interview-questions`, `PATCH /admin/interview-questions/:id`, `DELETE /admin/interview-questions/:id` (all recorded in `AdminAuditLog`).
