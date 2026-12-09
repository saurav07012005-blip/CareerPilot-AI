import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setupTestDb, teardownTestDb } from './testHelpers.js';
import { User } from '../src/models/User.js';
import { QuizResult } from '../src/models/QuizResult.js';
import { AptitudeQuestion } from '../src/models/AptitudeQuestion.js';
import { CodingQuestion } from '../src/models/CodingQuestion.js';
import { InterviewQuestion } from '../src/models/InterviewQuestion.js';

let app;
let student1Token;
let student2Token;
let adminToken;

beforeAll(async () => {
  app = await setupTestDb();

  const [s1, s2] = await Promise.all([
    request(app).post('/api/v1/auth/register').send({
      name: 'Ananya Sharma',
      email: 'ananya.qa@college.edu',
      password: 'Password123',
      college: 'IIIT Hyderabad',
      degree: 'B.Tech',
      branch: 'CSE',
      graduationYear: 2027,
      cgpa: 9.1,
      preferredRole: 'Software Development Engineer',
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'DSA']
    }),
    request(app).post('/api/v1/auth/register').send({
      name: 'Karan Patel',
      email: 'karan.qa@college.edu',
      password: 'Password123',
      college: 'NIT Warangal',
      degree: 'B.Tech',
      branch: 'ECE',
      graduationYear: 2027,
      cgpa: 8.4,
      preferredRole: 'Backend Engineer',
      skills: ['Python', 'SQL', 'Docker']
    })
  ]);

  student1Token = s1.body.data.accessToken;
  student2Token = s2.body.data.accessToken;

  const adminUser = await User.findOne({ role: 'admin' }).select('email').lean();
  const adminLogin = await request(app).post('/api/v1/auth/login').send({
    email: adminUser.email,
    password: 'ChangeMeAdmin123!'
  });
  adminToken = adminLogin.body.data.accessToken;
});

afterAll(async () => {
  await teardownTestDb();
});

describe('Module 1-3 Upgrade: Inventory, Quality & Functionality QA', () => {
  it('seeds >=270 interview questions (9 categories), >=150 coding problems (21 topics), and >=300 aptitude questions (5 categories)', async () => {
    const [intMeta, codMeta, aptMeta] = await Promise.all([
      request(app).get('/api/v1/interviews/meta').set('Authorization', `Bearer ${student1Token}`),
      request(app).get('/api/v1/coding/meta').set('Authorization', `Bearer ${student1Token}`),
      request(app).get('/api/v1/aptitude/meta').set('Authorization', `Bearer ${student1Token}`)
    ]);

    expect(intMeta.status).toBe(200);
    expect(intMeta.body.data.totalActive).toBeGreaterThanOrEqual(270);
    expect(intMeta.body.data.categories.length).toBe(9);
    expect(intMeta.body.data.companies.length).toBeGreaterThanOrEqual(10);

    expect(codMeta.status).toBe(200);
    expect(codMeta.body.data.totalQuestions).toBeGreaterThanOrEqual(150);
    expect(codMeta.body.data.topics.length).toBeGreaterThanOrEqual(21);
    expect(codMeta.body.data.roadmap.length).toBe(3);

    expect(aptMeta.status).toBe(200);
    expect(aptMeta.body.data.totalActive).toBeGreaterThanOrEqual(300);
    expect(aptMeta.body.data.categories.map((c) => c.id)).toEqual(
      expect.arrayContaining(['quantitative', 'logical', 'verbal', 'data_interpretation', 'technical'])
    );
  });

  it('prevents aptitude answer leakage pre-submission, rejects over-limit tests, and enforces non-repeating selection', async () => {
    // Public practice list must not leak answer key or explanation
    const bankRes = await request(app)
      .get('/api/v1/aptitude/questions?category=quantitative&limit=5')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(bankRes.status).toBe(200);
    expect(bankRes.body.data.length).toBe(5);
    for (const q of bankRes.body.data) {
      expect(q.correctOption).toBeUndefined();
      expect(q.explanation).toBeUndefined();
    }

    // Exact available count check
    const availRes = await request(app)
      .get('/api/v1/aptitude/available-count?category=data_interpretation')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(availRes.status).toBe(200);
    expect(availRes.body.data.availableCount).toBe(30);

    // Requesting more questions than available must fail cleanly instead of duplicating questions
    const overLimit = await request(app)
      .post('/api/v1/aptitude/quizzes')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ category: 'data_interpretation', questionCount: 40 });
    expect(overLimit.status).toBe(400);

    // Generating a 20-question test gives 20 unique questions without leaking keys
    const quiz1 = await request(app)
      .post('/api/v1/aptitude/quizzes')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ category: 'quantitative', questionCount: 20, timeLimitSeconds: 1200 });
    expect(quiz1.status).toBe(201);
    const ids1 = quiz1.body.data.questions.map((q) => String(q._id));
    expect(new Set(ids1).size).toBe(20);
    expect(quiz1.body.data.quiz.questionOptionOrders).toBeUndefined();
    for (const q of quiz1.body.data.questions) {
      expect(q.correctOption).toBeUndefined();
      expect(q.explanation).toBeUndefined();
    }

    // Second quiz in quantitative avoids repeating the first 20 seen questions
    const quiz2 = await request(app)
      .post('/api/v1/aptitude/quizzes')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ category: 'quantitative', questionCount: 20, timeLimitSeconds: 1200 });
    expect(quiz2.status).toBe(201);
    const ids2 = quiz2.body.data.questions.map((q) => String(q._id));
    const overlap = ids2.filter((id) => ids1.includes(id));
    expect(overlap.length).toBe(0);
  });

  it('accurately scores shuffled aptitude options, negative marking, auto-save, auto-submit, bookmarks, and retry-incorrect', async () => {
    const startRes = await request(app)
      .post('/api/v1/aptitude/quizzes')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        category: 'logical',
        questionCount: 3,
        timeLimitSeconds: 300,
        negativeMarkingEnabled: true,
        negativeMarkPerWrong: 0.25
      });
    expect(startRes.status).toBe(201);

    const quizId = startRes.body.data.quiz._id;
    const questions = startRes.body.data.questions;
    const q1 = questions[0];
    const q2 = questions[1];

    // Inspect DB mapping only inside test verification to pick exact shuffled displayed indices
    const dbQuiz = await QuizResult.findById(quizId).lean();
    const dbQuestions = await AptitudeQuestion.find({ _id: { $in: [q1._id, q2._id] } })
      .select('+correctOption')
      .lean();
    const q1Db = dbQuestions.find((x) => String(x._id) === String(q1._id));
    const q2Db = dbQuestions.find((x) => String(x._id) === String(q2._id));

    const q1Order = dbQuiz.questionOptionOrders[String(q1._id)];
    const q2Order = dbQuiz.questionOptionOrders[String(q2._id)];
    const q1CorrectDisplayed = q1Order.indexOf(q1Db.correctOption);
    const q2WrongDisplayed = [0, 1, 2, 3].find((idx) => q2Order[idx] !== q2Db.correctOption);

    // Auto-save progress & mark Q2 for review
    const saveProgress = await request(app)
      .patch(`/api/v1/aptitude/quizzes/${quizId}/progress`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        draftResponses: { [q1._id]: q1CorrectDisplayed },
        markedForReviewIds: [q2._id],
        durationSeconds: 45
      });
    expect(saveProgress.status).toBe(200);
    expect(saveProgress.body.data.quiz.markedForReviewIds).toContain(String(q2._id));

    // Submit with Q1 correct (from draft/payload), Q2 intentionally wrong, Q3 unattempted
    const submitRes = await request(app)
      .post(`/api/v1/aptitude/quizzes/${quizId}/submit`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        answers: [
          { questionId: q1._id, selectedOption: q1CorrectDisplayed, timeSpentSeconds: 15 },
          { questionId: q2._id, selectedOption: q2WrongDisplayed, timeSpentSeconds: 20 }
        ],
        durationSeconds: 300,
        autoSubmitted: true
      });

    expect(submitRes.status).toBe(200);
    const { result, detailedReview } = submitRes.body.data;
    expect(result.correctCount).toBe(1);
    expect(result.incorrectCount).toBe(1);
    expect(result.unattemptedCount).toBe(1);
    expect(result.totalMarks).toBe(0.75);
    expect(result.autoSubmitted).toBe(true);
    expect(detailedReview.length).toBe(3);
    expect(detailedReview[0].explanation).toBeTruthy();

    // Retry incorrect + unattempted creates targeted follow-up quiz
    const retryRes = await request(app)
      .post(`/api/v1/aptitude/quizzes/${quizId}/retry-incorrect`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({});
    expect(retryRes.status).toBe(201);
    expect(retryRes.body.data.questions.length).toBe(2);

    // Bookmark toggle works
    const bmRes = await request(app)
      .post(`/api/v1/aptitude/questions/${q1._id}/bookmark`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(bmRes.status).toBe(200);
    expect(bmRes.body.data.bookmarked).toBe(true);
  });

  it('generates distinct non-repeating interviews per category and evaluates with graceful deterministic fallback', async () => {
    const s1 = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        role: 'Backend Engineer',
        category: 'dbms_sql',
        interviewType: 'technical',
        difficulty: 'medium',
        questionCount: 5,
        durationMinutes: 15
      });
    expect(s1.status).toBe(201);
    const qIds1 = s1.body.data.interview.questions.map((q) => String(q.bankQuestionId));
    expect(new Set(qIds1).size).toBe(5);
    expect(s1.body.data.interview.questions.every((q) => q.category === 'dbms_sql')).toBe(true);

    // Consecutive interview in same category must not repeat same questions
    const s2 = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        role: 'Backend Engineer',
        category: 'dbms_sql',
        interviewType: 'technical',
        difficulty: 'medium',
        questionCount: 5,
        durationMinutes: 15
      });
    expect(s2.status).toBe(201);
    const qIds2 = s2.body.data.interview.questions.map((q) => String(q.bankQuestionId));
    expect(qIds2.filter((id) => qIds1.includes(id)).length).toBe(0);

    // Company-specific TCS track & HR track work cleanly
    const tcsSession = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        role: 'Systems Engineer',
        category: 'company_specific',
        companyTag: 'TCS',
        interviewType: 'company_specific',
        difficulty: 'easy',
        questionCount: 3
      });
    expect(tcsSession.status).toBe(201);
    expect(tcsSession.body.data.interview.configuration.companyTag).toBe('TCS');

    // Draft save + Answer submit + Complete works cleanly on s1
    const interviewId = s1.body.data.interview._id;
    const firstQ = s1.body.data.interview.questions[0];

    const draftRes = await request(app)
      .patch(`/api/v1/interviews/${interviewId}/draft`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        draftAnswers: { [firstQ.questionId]: 'ACID stands for Atomicity, Consistency, Isolation, Durability...' },
        currentQuestionIndex: 1,
        elapsedSeconds: 42
      });
    expect(draftRes.status).toBe(200);

    const ansRes = await request(app)
      .post(`/api/v1/interviews/${interviewId}/answer`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        questionId: firstQ.questionId,
        answerText:
          'ACID properties ensure reliable transactions: Atomicity executes all or nothing, Consistency preserves constraints, Isolation separates concurrent transactions using locks or MVCC, and Durability persists committed writes to WAL logs.',
        timeSpentSeconds: 70
      });
    expect(ansRes.status).toBe(200);
    expect(ansRes.body.data.interview.answers[0].evaluation.source).toBe('deterministic_fallback');
    expect(ansRes.body.data.interview.answers[0].evaluation.score).toBeGreaterThan(0);

    const compRes = await request(app)
      .post(`/api/v1/interviews/${interviewId}/complete`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(compRes.status).toBe(200);
    expect(compRes.body.data.interview.status).toBe('completed');
    expect(compRes.body.data.interview.evaluationSummary.evaluationMode).toBe('deterministic_fallback');
    expect(compRes.body.data.interview.evaluationSummary.recommendedNextDifficulty).toBeTruthy();

    // RBAC check on admin interview question endpoints
    const forbidStudent = await request(app)
      .post('/api/v1/admin/interview-questions')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        questionCode: 'IQ-STD-FAIL',
        category: 'hr',
        subcategory: 'Behavioral',
        questionText: 'Should fail for student role?',
        difficulty: 'easy'
      });
    expect(forbidStudent.status).toBe(403);

    const adminCreate = await request(app)
      .post('/api/v1/admin/interview-questions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        questionCode: 'IQ-QA-CUSTOM-1',
        category: 'operating_systems',
        subcategory: 'Deadlocks',
        questionText: 'Compare deadlock prevention vs deadlock avoidance with Banker algorithm.',
        difficulty: 'hard'
      });
    expect(adminCreate.status).toBe(201);
    const createdIQId = adminCreate.body.data.question._id;

    const adminDelete = await request(app)
      .delete(`/api/v1/admin/interview-questions/${createdIQId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDelete.status).toBe(200);
    const checkArchived = await InterviewQuestion.findById(createdIQId).lean();
    expect(checkArchived.isActive).toBe(false);
  });

  it('protects hidden test cases & reference solutions, persists bookmarks/notes/revisions, and enforces Judge0 guard', async () => {
    const sampleProblem = await CodingQuestion.findOne({ status: 'active' }).lean();
    expect(sampleProblem).toBeTruthy();

    const detail = await request(app)
      .get(`/api/v1/coding/questions/${sampleProblem.slug}`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.question.referenceSolutions).toBeUndefined();
    expect(detail.body.data.question.hiddenTestCount).toBeGreaterThan(0);
    expect(detail.body.data.question.testCases.every((tc) => !tc.isHidden)).toBe(true);

    // Bookmark, revision mark, personal note
    const [bm, rev, note] = await Promise.all([
      request(app)
        .post(`/api/v1/coding/questions/${sampleProblem._id}/bookmark`)
        .set('Authorization', `Bearer ${student1Token}`),
      request(app)
        .post(`/api/v1/coding/questions/${sampleProblem._id}/revision`)
        .set('Authorization', `Bearer ${student1Token}`),
      request(app)
        .patch(`/api/v1/coding/questions/${sampleProblem._id}/notes`)
        .set('Authorization', `Bearer ${student1Token}`)
        .send({ note: 'Use hash map for O(n) lookup.' })
    ]);
    expect(bm.body.data.bookmarked).toBe(true);
    expect(rev.body.data.revisionMarked).toBe(true);
    expect(note.body.data.note).toBe('Use hash map for O(n) lookup.');

    // Filter by bookmarked=true
    const filtered = await request(app)
      .get('/api/v1/coding/questions?bookmarked=true')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.items.some((x) => x.slug === sampleProblem.slug)).toBe(true);

    // Random problem endpoint
    const randomRes = await request(app)
      .get('/api/v1/coding/random?difficulty=easy')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(randomRes.status).toBe(200);
    expect(randomRes.body.data.question.difficulty).toBe('easy');

    // Judge0 unconfigured guard returns clear disabled execution message without running arbitrary local code
    const execRes = await request(app)
      .post('/api/v1/coding/submissions')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        questionId: sampleProblem._id,
        language: 'javascript',
        sourceCode: 'console.log(process.env)',
        mode: 'run'
      });
    expect(execRes.status).toBe(200);
    expect(execRes.body.data.executed).toBe(false);
    expect(execRes.body.data.providerStatus.configured).toBe(false);
    expect(execRes.body.data.message).toMatch(/Judge0/i);
  });

  it('enforces strict cross-user ownership isolation across interviews, aptitude quizzes, and coding progress', async () => {
    // Student 1 creates an interview & a quiz
    const [s1Int, s1Quiz, sampleProblem] = await Promise.all([
      request(app)
        .post('/api/v1/interviews')
        .set('Authorization', `Bearer ${student1Token}`)
        .send({ role: 'SDE', category: 'hr', interviewType: 'hr', difficulty: 'easy', questionCount: 2 }),
      request(app)
        .post('/api/v1/aptitude/quizzes')
        .set('Authorization', `Bearer ${student1Token}`)
        .send({ category: 'verbal', questionCount: 3 }),
      CodingQuestion.findOne({ status: 'active' }).lean()
    ]);

    const intId = s1Int.body.data.interview._id;
    const quizId = s1Quiz.body.data.quiz._id;

    // Student 2 cannot read or mutate Student 1's interview
    const [rInt, dInt, aInt, cInt] = await Promise.all([
      request(app).get(`/api/v1/interviews/${intId}`).set('Authorization', `Bearer ${student2Token}`),
      request(app)
        .patch(`/api/v1/interviews/${intId}/draft`)
        .set('Authorization', `Bearer ${student2Token}`)
        .send({ elapsedSeconds: 99 }),
      request(app)
        .post(`/api/v1/interviews/${intId}/answer`)
        .set('Authorization', `Bearer ${student2Token}`)
        .send({ questionId: 'q1', answerText: 'Hijack' }),
      request(app).post(`/api/v1/interviews/${intId}/complete`).set('Authorization', `Bearer ${student2Token}`)
    ]);
    expect(rInt.status).toBe(404);
    expect(dInt.status).toBe(404);
    expect(aInt.status).toBe(404);
    expect(cInt.status).toBe(404);

    // Student 2 cannot save progress or submit Student 1's quiz
    const [pQuiz, sQuiz] = await Promise.all([
      request(app)
        .patch(`/api/v1/aptitude/quizzes/${quizId}/progress`)
        .set('Authorization', `Bearer ${student2Token}`)
        .send({ durationSeconds: 10 }),
      request(app)
        .post(`/api/v1/aptitude/quizzes/${quizId}/submit`)
        .set('Authorization', `Bearer ${student2Token}`)
        .send({ answers: [] })
    ]);
    expect(pQuiz.status).toBe(404);
    expect(sQuiz.status).toBe(404);

    // Student 2 does NOT see Student 1's coding notes or bookmarks
    const s2Detail = await request(app)
      .get(`/api/v1/coding/questions/${sampleProblem.slug}`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(s2Detail.status).toBe(200);
    expect(s2Detail.body.data.question.personalNote).toBe('');
    expect(s2Detail.body.data.question.isBookmarked).toBe(false);
    expect(s2Detail.body.data.question.isRevisionMarked).toBe(false);
  });

  it('persists data across session refresh, logout, and re-login and revokes refresh cookie on logout', async () => {
    const agent = request.agent(app);

    // 1. Login via cookie-setting endpoint
    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: 'ananya.qa@college.edu',
      password: 'Password123'
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.headers['set-cookie']).toBeDefined();

    // 2. Refresh session transparently using HTTP-only cookie
    const refreshRes = await agent.post('/api/v1/auth/refresh').send({});
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    // 3. Create persistent records across modules while logged in
    const [rvRes, appRes, chatRes] = await Promise.all([
      agent.post('/api/v1/resume-versions').send({
        title: 'SDE Campus Version',
        versionLabel: 'v2-persist',
        template: 'software-developer',
        structuredContent: { summary: 'Final-year CSE student building full-stack MERN apps.' }
      }),
      agent.post('/api/v1/applications').send({
        company: 'Persistent Corp',
        role: 'Junior Backend Developer',
        status: 'Applied'
      }),
      agent.post('/api/v1/chats').send({ title: 'Persistence Check Chat' })
    ]);
    expect(rvRes.status).toBe(201);
    expect(appRes.status).toBe(201);
    expect(chatRes.status).toBe(201);

    // 4. Logout clears cookies and revokes refresh token
    const logoutRes = await agent.post('/api/v1/auth/logout').send({});
    expect(logoutRes.status).toBe(200);

    const refreshAfterLogout = await agent.post('/api/v1/auth/refresh').send({});
    expect(refreshAfterLogout.status).toBe(401);

    // 5. Re-login and verify every saved module record persists cleanly
    const relogin = await agent.post('/api/v1/auth/login').send({
      email: 'ananya.qa@college.edu',
      password: 'Password123'
    });
    expect(relogin.status).toBe(200);
    const freshToken = relogin.body.data.accessToken;

    const [versions, apps, chats, interviews, quizzes] = await Promise.all([
      agent.get('/api/v1/resume-versions').set('Authorization', `Bearer ${freshToken}`),
      agent.get('/api/v1/applications').set('Authorization', `Bearer ${freshToken}`),
      agent.get('/api/v1/chats').set('Authorization', `Bearer ${freshToken}`),
      agent.get('/api/v1/interviews').set('Authorization', `Bearer ${freshToken}`),
      agent.get('/api/v1/aptitude/results').set('Authorization', `Bearer ${freshToken}`)
    ]);

    expect(versions.body.data.some((v) => v.title === 'SDE Campus Version')).toBe(true);
    expect(apps.body.data.items.some((a) => a.company === 'Persistent Corp')).toBe(true);
    expect(chats.body.data.some((c) => c.title === 'Persistence Check Chat')).toBe(true);
    expect(interviews.body.data.length).toBeGreaterThanOrEqual(1);
    expect(quizzes.body.data.items.length).toBeGreaterThanOrEqual(1);
  });
});
