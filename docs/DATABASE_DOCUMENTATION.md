# Database Documentation — CareerPilot AI

Database engine: **MongoDB** accessed via **Mongoose ODM** (`strictQuery: true`).
All user-owned models enforce an indexed `userId` (`ObjectId` reference to `User`) and Mongoose `timestamps` (`createdAt`, `updatedAt`).

## Collections & Schemas

1. **`users` (`User`)**
   - Fields: `name`, `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (`student` | `admin`), `isActive`, `emailVerifiedAt`, `emailVerifyTokenHash`, `resetTokenHash`, `resetTokenExpiresAt`, `college`, `degree`, `branch`, `graduationYear`, `cgpa`, `preferredRole`, `skills[]`, `location`, `portfolioUrl`, `githubUrl`, `linkedinUrl`, `photo`, `preferences` (`emailNotifications`, `aiConsentGiven`, `aiConsentAt`, `reducedMotion`), `codingBookmarks[]`, `refreshTokens[]` (`tokenHash`, `expiresAt`, `select: false`), `lastActiveAt`.
   - Indexes: `email` (unique), `{ role: 1, isActive: 1, createdAt: -1 }`.

2. **`resumes` (`Resume`)**
   - Fields: `userId`, `title`, `targetRole`, `sourceType` (`upload` | `builder`), `fileMeta` (`originalName`, `storedName`, `mimeType`, `sizeBytes`, `sha256`, `extension`), `structuredContent`, `extractedText` (`select: false`), `wordCount`, `pageCountEstimate`, `extractionStatus`, `extractionWarnings[]`, `version`, `status`, `retentionExpiresAt`.
   - Indexes: `{ userId: 1, createdAt: -1 }`.

3. **`resumeanalyses` (`ResumeAnalysis`)**
   - Fields: `userId`, `resumeId`, `targetRole`, `isFresherMode`, `score`, `deterministicScore`, `scoreLabel`, `disclaimer`, `rubricVersion`, `scoringBreakdown[]` (11 rubric criteria), `aiAssessmentStatus`, `aiErrorMessage`, `strengths[]`, `weaknesses[]`, `missingSections[]`, `missingKeywords[]`, `grammarSuggestions[]`, `formattingSuggestions[]`, `projectFeedback[]`, `experienceFeedback[]`, `recommendations[]`, `caveats[]`, `providerMeta`.
   - Indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, resumeId: 1, createdAt: -1 }`.

4. **`resumeversions` (`ResumeVersion`)**
   - Fields: `userId`, `resumeId`, `title`, `versionLabel`, `template` (5 templates), `structuredContent`.
   - Indexes: `{ userId: 1, updatedAt: -1 }`.

5. **`jobs` (`Job`)**
   - Fields: `title`, `company`, `location`, `remoteStatus`, `description`, `requiredSkills[]`, `preferredSkills[]`, `experienceLevel`, `employmentType`, `salaryRange`, `applyUrl`, `source`, `isDemo`, `status`, `createdBy`, `postedAt`.
   - Indexes: `{ status: 1, location: 1, postedAt: -1 }`, text index on `title`, `company`, `description`, `requiredSkills`.

6. **`jobmatches` (`JobMatch`)**
   - Fields: `userId`, `resumeId`, `resumeVersionId`, `resumeLabel`, `jobId`, `jobTitle`, `company`, `sourceType`, `jobDescriptionSnapshot`, `extractedRequirements`, `overallScore`, `matchBreakdown`, `matchedSkills[]`, `missingSkills[]`, `matchedEvidence[]`, `missingRequirements[]`, `recommendations[]`, `optimizedSections[]`, `providerMeta`.
   - Indexes: `{ userId: 1, createdAt: -1 }`.

7. **`interviews` (`Interview`)**
   - Fields: `userId`, `configuration`, `status`, `currentQuestionIndex`, `questions[]`, `answers[]` (with 5-axis rubric evaluation), `evaluationSummary`, `totalScore`, `startedAt`, `pausedAt`, `elapsedSeconds`, `completedAt`.
   - Indexes: `{ userId: 1, createdAt: -1 }`.

8. **`codingquestions` (`CodingQuestion`)**
   - Fields: `title`, `slug` (unique), `statement`, `constraints[]`, `examples[]`, `testCases[]` (`isHidden` stripped on student read), `difficulty`, `topic`, `supportedLanguages[]`, `starterCode`, `isDailyChallenge`, `dailyChallengeDate`, `status`.
   - Indexes: `slug` (unique), `{ status: 1, topic: 1, difficulty: 1 }`.

9. **`codingsubmissions` (`CodingSubmission`)**
   - Fields: `userId`, `questionId`, `language`, `sourceCode`, `mode`, `providerName`, `providerToken`, `status`, `resultsSummary`, `submittedAt`.
   - Indexes: `{ userId: 1, submittedAt: -1 }`, `{ userId: 1, questionId: 1, status: 1 }`.

10. **`aptitudequestions` (`AptitudeQuestion`)**
    - Fields: `question`, `options[]`, `correctOption` (`select: false`), `explanation`, `category`, `topic`, `difficulty`, `companyTag`, `sourceLabel`, `status`.
    - Indexes: `{ status: 1, category: 1, topic: 1, difficulty: 1 }`.

11. **`quizresults` (`QuizResult`)**
    - Fields: `userId`, `category`, `topic`, `difficulty`, `companyTag`, `questionIds[]`, `responses[]`, `score`, `totalQuestions`, `accuracy`, `topicBreakdown`, `durationSeconds`, `timeLimitSeconds`, `status`, `startedAt`, `completedAt`.
    - Indexes: `{ userId: 1, createdAt: -1 }`.

12. **`skillassessments` (`SkillAssessment`)** & **`learningroadmaps` (`LearningRoadmap`)**
    - User-owned assessments (`gaps[]`, `strengths[]`, `readinessPercentage`) and phased roadmaps (`phases[].tasks[]`, `completion`). Indexed by `{ userId: 1, createdAt: -1 }`.

13. **`applications` (`Application`)**
    - Fields: `userId`, `jobId`, `company`, `role`, `applicationDate`, `deadlineDate`, `description`, `applyUrl`, `status` (7 stages), `interviewDate`, `notes`, `salary`, `statusHistory[]`.
    - Indexes: `{ userId: 1, status: 1, interviewDate: 1 }`, `{ userId: 1, createdAt: -1 }`.

14. **`chatsessions` (`ChatSession`)**
    - Fields: `userId`, `title`, `useProfileContext`, `messages[]`, `contextReferences[]`. Indexed by `{ userId: 1, updatedAt: -1 }`.

15. **`notifications` (`Notification`)**
    - Fields: `userId`, `type`, `title`, `body`, `readAt`, `scheduledFor`, `relatedEntity`, `emailDelivery`. Indexed by `{ userId: 1, readAt: 1, createdAt: -1 }`.

16. **`adminauditlogs` (`AdminAuditLog`)**, **`learningresources` (`LearningResource`)**, **`reportedcontents` (`ReportedContent`)**, **`platformsettings` (`PlatformSetting`)**
    - Track privileged admin actions, curated learning resources, moderation queue, and non-secret feature toggles.

## Data Retention & Deletion Policy
- Uploaded resumes carry a configurable `retentionExpiresAt` (default 180 days via `RESUME_RETENTION_DAYS`).
- Deleting a resume removes the file from `UPLOAD_DIR` and purges associated `ResumeAnalysis` records.
- Deleting a user account (`DELETE /api/v1/users/me`) cascades across all 12+ user-owned collections and deletes uploaded files on disk.


## Placement Practice Module Upgrade Schema Additions

17. **`interviewquestions` (`InterviewQuestion`)**
    - Fields: `questionCode` (unique), `questionText`, `category` (9 placement categories), `subcategory`, `difficulty`, `expectedAnswerPoints[]`, `evaluationCriteria[]`, `companyTag`, `questionType`, `sourceLabel` (`general_practice` | `company_pattern`), `isActive`.
    - Indexes: `{ isActive: 1, category: 1, difficulty: 1 }`, `{ isActive: 1, companyTag: 1, difficulty: 1 }`.

18. **`userpracticeprogresses` (`UserPracticeProgress`)**
    - Fields: `userId` (unique ref to `User`), `codingBookmarks[]`, `codingRevisionMarks[]`, `codingRecentAttemptedIds[]`, `codingNotes[]` (`{ questionId, note, updatedAt }`), `aptitudeBookmarks[]`, `recentAptitudeQuestionIds[]`, `recentInterviewQuestionIds[]`.
    - Cascade deleted on `DELETE /api/v1/users/me`.

19. **Extended Fields on Existing Collections**
    - `Interview`: `draftAnswers`, `currentQuestionIndex`, `elapsedSeconds`, `pausedAt`, per-question `bankQuestionId`/`category`/`sourceLabel`/`evaluationCriteria`, per-answer `evaluation.source`, `evaluationSummary.evaluationMode`, `recommendedNextDifficulty`.
    - `CodingQuestion`: `problemCode`, `inputFormat`, `outputFormat`, `topicTags`, `roadmapTier`, `companyTags`, `hints`, `editorial`, `expectedComplexity`, `referenceSolutions` (stripped from student detail API responses).
    - `AptitudeQuestion`: expanded categories (`data_interpretation`, `technical`), `questionCode`, `subtopic`, `steps`, `recommendedTimeSeconds`, `marks`, `negativeMarks`.
    - `QuizResult`: `questionOptionOrders`, `draftResponses`, `markedForReviewIds`, `negativeMarkingEnabled`, `negativeMarkPerWrong`, `marksPerQuestion`, `totalMarks`, `maxMarks`, `attemptedCount`, `correctCount`, `incorrectCount`, `unattemptedCount`, `difficultyBreakdown`, `autoSubmitted`.
