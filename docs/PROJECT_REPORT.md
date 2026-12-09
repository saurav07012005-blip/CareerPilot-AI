# Project Report & Abstract — CareerPilot AI

## Abstract
Preparing for campus and off-campus placements requires college students to juggle disconnected tools for resume formatting, keyword alignment, DSA practice, aptitude drills, mock interviews, and application tracking. **CareerPilot AI** solves this fragmentation by delivering an integrated, account-based full-stack web platform built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, and Google Gemini AI. Unlike black-box AI wrappers, CareerPilot AI separates reproducible 100-point deterministic ATS heuristics (with fresher-fairness treatment) from schema-validated AI feedback, treats uploaded documents as untrusted input, enforces strict student/admin role isolation, and reports honest availability states for external execution (Judge0) and email (SMTP) integrations.

## 1. Problem Statement
1. Generic resume feedback fails to explain structural vs. role-keyword gaps.
2. Entry-level students (freshers) are unfairly penalized by naive scoring rubrics when they lack full-time work history.
3. Interview, coding, aptitude, and application tracking progress remain scattered without unified analytics.
4. AI tools often hallucinate unverified metrics or job openings when prompts lack strict schema and factual guardrails.

## 2. Objectives
- Provide persistent, user-isolated student workspaces backed by MongoDB.
- Implement a transparent 11-criterion, 100-point deterministic ATS compatibility scorer paired with optional Gemini qualitative insights.
- Enable multi-version resume creation across 5 templates with selectable-text PDF generation.
- Deliver end-to-end preparation modules (Job Matching, AI Mock Interviews, Coding Practice, Timed Aptitude Quizzes, Skill-Gap Roadmaps, Kanban Application Tracker, Career Chat, Notifications).
- Provide a role-restricted Admin Portal with `AdminAuditLog` accountability.

## 3. Existing vs. Proposed System
- **Existing**: Disconnected spreadsheets, static PDF templates, unverified ATS claims, isolated quiz portals.
- **Proposed**: Unified React + Express + MongoDB platform with central `AIProvider`, `Judge0` isolation, `Nodemailer` opt-in alerts, Zod request/response validation, and verifiable end-to-end persistence.

## 4. Feasibility & Methodology
- **Technical Feasibility**: Built on proven MERN + Vite stack with modular MVC/Service-Provider separation.
- **Security Feasibility**: Magic-byte file validation, bcrypt cost 12, rotating refresh tokens, Zod schemas, rate limiting, and non-root private uploads.
- **Priority-Driven Delivery**: Implemented strictly in PRD priority phases (P0 Foundation → P1 Resume Core → P2 Preparation → P3 Integrations → P4 Admin & QA).

## 5. Results & Conclusion
All prioritized workflows (P0–P4) are implemented end-to-end, backed by 17+ Mongoose models, verified with automated backend integration tests (`Vitest + Supertest + mongodb-memory-server`), frontend component tests (`Vitest + React Testing Library`), and production Vite compilation.

## 6. References
1. CareerPilot AI Product Requirements Document (PRD v1.0), 25 November 2026.
2. Express.js & Mongoose ODM Official Documentation.
3. Google Gemini API Structured Output Documentation.
4. OWASP Top 10 Web Application Security Guidelines.
