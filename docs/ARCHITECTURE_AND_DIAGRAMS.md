# System Architecture & Engineering Diagrams — CareerPilot AI

## 1. System Architecture Diagram

```mermaid
flowchart LR
    Browser["Student / Admin Browser (React + Vite + Tailwind)"] -->|HTTPS JSON / Multipart| API["Express REST API (/api/v1)"]
    API --> MW["Middleware: RequestId, Helmet, CORS, RateLimit, Auth, RBAC, Zod"]
    MW --> Services["Domain Services Layer"]
    Services --> DB[("MongoDB / Mongoose (17+ Models)")]
    Services --> Files["Private File Storage (UPLOAD_DIR)"]
    Services --> AI["AIProvider Interface (Gemini Adapter)"]
    Services --> Judge0["Judge0 Sandbox Adapter (External)"]
    Services --> SMTP["Nodemailer SMTP Adapter (Optional)"]
    Services --> JobAPI["External Job Feed Adapter (Optional)"]
```

## 2. Use Case Diagram

```mermaid
flowchart TD
    Guest(("Guest / Visitor"))
    Student(("Student"))
    Admin(("Administrator"))

    Guest --> UC1["View Landing Page"]
    Guest --> UC2["Register Student Account"]
    Guest --> UC3["Login / Password Reset"]

    Student --> UC4["Upload & Analyze Resume (ATS + Gemini)"]
    Student --> UC5["Build Multi-Version Resume & Export PDF"]
    Student --> UC6["Match Job Description & Optimize"]
    Student --> UC7["Run AI Mock Interviews"]
    Student --> UC8["Practice Coding & Timed Aptitude Quizzes"]
    Student --> UC9["Assess Skill Gaps & Follow Roadmap"]
    Student --> UC10["Track Applications (Kanban/Calendar/List)"]
    Student --> UC11["Use Career Assistant & Notifications"]

    Admin --> UC12["View Aggregated Platform Analytics"]
    Admin --> UC13["Manage Student Accounts"]
    Admin --> UC14["CRUD Jobs, Coding, Aptitude, Resources"]
    Admin --> UC15["Moderate Reports & Audit Logs"]
```

## 3. Data Flow Diagram — Level 0 (Context Diagram)

```mermaid
flowchart LR
    Student["Student"] -->|Resumes, JDs, Answers, Code, Apps| System["CareerPilot AI Platform"]
    System -->|ATS Scores, PDF Reports, Quizzes, Roadmaps, Reminders| Student
    Admin["Administrator"] -->|Content CRUD, Moderation, Flags| System
    System -->|Aggregated Metrics & Audit Logs| Admin
    System <-->|Structured Prompts / JSON| Gemini["Google Gemini API"]
    System <-->|Code Submissions / Test Results| Judge0["Judge0 Execution API"]
    System -->|Opt-in Alerts & Resets| SMTP["SMTP Mail Server"]
```

## 4. Data Flow Diagram — Level 1

```mermaid
flowchart TD
    S["Student"] -->|PDF/DOCX| P1["1.0 Auth & Ownership Gate"]
    P1 -->|Authenticated UserId| P2["2.0 Resume Parser & ATS Scorer"]
    P2 -->|Extracted Text| P3["3.0 AI Provider & Schema Validator"]
    P2 -->|100-pt Breakdown| D1[("Resumes & ResumeAnalyses")]
    P3 -->|Validated Feedback| D1
    P1 --> P4["4.0 Prep Modules (Interview/Coding/Aptitude)"]
    P4 --> D2[("Interviews, Submissions, QuizResults")]
    P1 --> P5["5.0 Roadmap & Application Tracker"]
    P5 --> D3[("Roadmaps, Applications, Notifications")]
    A["Administrator"] --> P6["6.0 Admin Content & Moderation"]
    P6 --> D4[("Jobs, Questions, Resources, AdminAuditLog")]
```

## 5. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ RESUME : owns
    USER ||--o{ RESUME_VERSION : builds
    USER ||--o{ RESUME_ANALYSIS : owns
    RESUME ||--o{ RESUME_ANALYSIS : evaluated_in
    USER ||--o{ JOB_MATCH : creates
    RESUME ||--o{ JOB_MATCH : compared_in
    USER ||--o{ INTERVIEW : attempts
    USER ||--o{ CODING_SUBMISSION : submits
    CODING_QUESTION ||--o{ CODING_SUBMISSION : tested_against
    USER ||--o{ QUIZ_RESULT : completes
    USER ||--o{ SKILL_ASSESSMENT : generates
    SKILL_ASSESSMENT ||--o{ LEARNING_ROADMAP : produces
    USER ||--o{ APPLICATION : tracks
    USER ||--o{ CHAT_SESSION : chats
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ ADMIN_AUDIT_LOG : records
```

## 6. Deployment Diagram

```mermaid
flowchart TB
    subgraph ClientTier["Client Tier"]
      CDN["Vercel Static Hosting (React + Vite Bundle)"]
    end
    subgraph AppTier["Application Tier"]
      Node["Render Web Service (Node.js + Express /api/v1)"]
      Disk["Private Ephemeral/Attached Disk (UPLOAD_DIR)"]
      Node --> Disk
    end
    subgraph DataTier["Managed Data & External Providers"]
      Atlas[("MongoDB Atlas Cluster")]
      Gemini["Google Gemini API"]
      Judge0["Judge0 Execution API"]
      SMTP["SMTP Relay"]
    end
    CDN -->|HTTPS CORS + Credentials| Node
    Node -->|TLS Mongoose| Atlas
    Node -->|HTTPS Server Key| Gemini
    Node -->|HTTPS Isolated Sandbox| Judge0
    Node -->|TLS Nodemailer| SMTP
```
