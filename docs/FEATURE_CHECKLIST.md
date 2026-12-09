# PRD Feature Checklist — CareerPilot AI v1.0

Status Legend: **Not Started** | **In Progress** | **Implemented** | **Tested** | **Verified**

| Priority | Module / Feature | Status | Verification Evidence |
|---|---|---|---|
| **P0** | Student Registration, Login, Logout, Refresh Rotation | **Verified** | Backend integration suite (`api.test.js` P0) |
| **P0** | Password Reset (Single-Use Expiring Token) & Optional Email Verification | **Implemented** | Implemented in `authService.js`; SMTP checked in unconfigured state |
| **P0** | Profile Management, AI Consent, Data Export & Cascading Deletion | **Verified** | Backend integration suite (`DELETE /users/me`, `PATCH /users/me`) |
| **P0** | Strict Student / Admin Role Separation | **Verified** | Public admin signup blocked; `/admin/*` returns 403 for students |
| **P0** | Application Shell, Landing Page & Persisted Dashboard | **Verified** | Frontend build + `app.test.jsx` + `GET /dashboard` test |
| **P1** | PDF/DOCX Upload, Magic-Byte Validation & Text Extraction | **Verified** | `pdfjs-dist` + `mammoth`, spoofed PDF rejected, scanned PDF handled |
| **P1** | Deterministic 100-Point ATS Rubric (11 Criteria + Fresher Fairness) | **Verified** | Reproducibility asserted across repeated analysis runs |
| **P1** | Gemini AI Resume Review Behind `AIProvider` + Schema Validation | **Tested** | Unconfigured & malformed JSON paths tested (`AIProviderError`) |
| **P1** | Resume History, Score Comparison, Recommendation Actions & PDF Export | **Verified** | Ownership isolation & `%PDF-` report download tested |
| **P1** | Resume Builder (5 Templates, Live Preview, Reorder, PDF Export) | **Verified** | Create, template PDF export verified (`%PDF-`) |
| **P1** | Job Description Matching & Review-Required Optimization | **Verified** | Matched/missing skill extraction & persistence verified |
| **P2** | AI Mock Interview Simulator (Timer, Pause/Resume, Skip, Evaluation) | **Verified** | End-to-end interview lifecycle verified in `api.test.js` |
| **P2** | Coding Practice (C++/Java/Python/JS, Bookmarks, Streaks, Judge0 Adapter) | **Verified** | Unconfigured Judge0 disabled state + bookmarking tested |
| **P2** | Aptitude & Reasoning (Quant/Logical/Verbal, Timed Quiz, Answer Keys) | **Verified** | Key stripping & server-side scoring verified |
| **P2** | Skill Gap Analyzer & Learning Roadmap (Preserves Completed Tasks) | **Verified** | Task toggle + regeneration preservation verified |
| **P2** | Application Tracker (7 Statuses, Kanban, Calendar, List, History) | **Verified** | Status history & interview reminder creation verified |
| **P2** | Career Assistant Chat (Markdown, History, Context Toggle, Disclaimer) | **Verified** | Session creation & offline fallback verified |
| **P3** | Judge0, Job API & SMTP Adapters (Honest Configured/Unconfigured States) | **Verified** | `/api/v1/health/ready` & submission endpoint verified |
| **P4** | Notifications (Read/Unread, Mark All Read, Reminder Sync) | **Verified** | Read state & `read-all` verified |
| **P4** | Admin Portal (Aggregated Analytics, Content CRUD, Moderation, `AdminAuditLog`) | **Verified** | Job creation, integration flag & audit log verified |
| **P4** | Documentation Suite (`README`, SRS, Diagrams, DB, API, Testing, Deploy) | **Verified** | All deliverables authored in `README.md` and `docs/` |
