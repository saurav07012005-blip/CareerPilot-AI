import crypto from 'node:crypto';
import { z } from 'zod';
import { Interview } from '../models/Interview.js';
import { InterviewQuestion, INTERVIEW_CATEGORIES } from '../models/InterviewQuestion.js';
import { Resume } from '../models/Resume.js';
import { ResumeVersion } from '../models/ResumeVersion.js';
import { UserPracticeProgress } from '../models/UserPracticeProgress.js';
import { getAIProvider } from '../providers/aiProvider.js';
import '../providers/geminiProvider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { escapeRegex, sanitizeUntrustedDocumentText } from '../utils/sanitize.js';

const CATEGORY_LABELS = {
  hr: 'HR & Behavioral Interview',
  programming_fundamentals: 'Programming Fundamentals',
  dsa: 'Data Structures & Algorithms',
  dbms_sql: 'Database & SQL',
  operating_systems: 'Operating Systems',
  computer_networks: 'Computer Networks',
  software_engineering_web: 'Software Engineering & Web Dev',
  project_based: 'Project-Based Defense',
  company_specific: 'Company-Specific Pattern Prep'
};

const COMPANY_TRACKS = [
  'TCS',
  'Infosys',
  'Accenture',
  'Capgemini',
  'Cognizant',
  'Wipro',
  'Deloitte',
  'Amazon',
  'Microsoft',
  'Google'
];

const generatedQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        prompt: z.string().min(10),
        topic: z.string().default('General'),
        expectedPoints: z.array(z.string()).max(6).default([])
      })
    )
    .min(1)
});

const answerEvalSchema = z.object({
  technicalAccuracy: z.number().min(0).max(10),
  clarity: z.number().min(0).max(10),
  relevance: z.number().min(0).max(10),
  completeness: z.number().min(0).max(10),
  problemSolving: z.number().min(0).max(10),
  feedback: z.string(),
  evidence: z.string().default(''),
  missingPoints: z.array(z.string()).max(6).default([]),
  incorrectConcepts: z.array(z.string()).max(5).default([]),
  suggestedAnswer: z.string().default(''),
  suggestedStructure: z.string().default(''),
  topicsToRevise: z.array(z.string()).max(5).default([])
});

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function getUserActualProjectContext(userId) {
  const [latestResume, latestVersion] = await Promise.all([
    Resume.findOne({ userId, status: 'active' }).select('+extractedText title targetRole').sort({ createdAt: -1 }).lean(),
    ResumeVersion.findOne({ userId }).sort({ updatedAt: -1 }).lean()
  ]);

  const projects = [];
  const skills = [];

  if (latestVersion?.structuredContent) {
    for (const p of latestVersion.structuredContent.projects || []) {
      if (p?.title) {
        projects.push(`${p.title}${p.techStack ? ` (${p.techStack})` : ''}`);
      }
    }
    if (Array.isArray(latestVersion.structuredContent.skills)) {
      skills.push(...latestVersion.structuredContent.skills);
    }
  }

  let resumeExcerpt = '';
  if (latestResume?.extractedText) {
    resumeExcerpt = sanitizeUntrustedDocumentText(latestResume.extractedText, 2500);
  }

  return { projects, skills: Array.from(new Set(skills)), resumeExcerpt };
}

function deterministicEvaluateAnswer(answerText, question) {
  const text = (answerText || '').trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const expectedPoints = question.expectedPoints || [];

  // Match answer coverage against expectedAnswerPoints keywords
  const matchedPoints = [];
  const missingPoints = [];
  for (const pt of expectedPoints) {
    const tokens = pt
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 4);
    const hits = tokens.filter((t) => lower.includes(t)).length;
    if (tokens.length > 0 && hits >= Math.max(1, Math.ceil(tokens.length * 0.35))) {
      matchedPoints.push(pt);
    } else {
      missingPoints.push(pt);
    }
  }

  const coverageRatio = expectedPoints.length > 0 ? matchedPoints.length / expectedPoints.length : wordCount >= 40 ? 0.7 : 0.4;
  const hasExample = /(for example|such as|e\.g\.|in my project|when i|because|therefore|star)/i.test(text);
  const hasStructure = /(first|second|finally|situation|task|action|result|trade-off|complexity|o\()/i.test(text);

  const base = wordCount >= 65 ? 7 : wordCount >= 35 ? 6 : wordCount >= 15 ? 4 : 2;
  const technicalAccuracy = Math.min(10, Math.round(base * 0.6 + coverageRatio * 4));
  const clarity = Math.min(10, base + (hasStructure ? 2 : wordCount >= 25 ? 1 : 0));
  const relevance = Math.min(10, wordCount >= 12 ? Math.max(5, Math.round(4 + coverageRatio * 6)) : 3);
  const completeness = Math.min(10, Math.round(coverageRatio * 7 + (wordCount >= 50 ? 3 : 1)));
  const problemSolving = Math.min(10, base + (hasExample ? 2 : 0));

  const score = Math.round(((technicalAccuracy + clarity + relevance + completeness + problemSolving) / 5) * 10);

  return {
    technicalAccuracy,
    clarity,
    relevance,
    completeness,
    problemSolving,
    score,
    feedback:
      wordCount < 20
        ? 'Deterministic evaluation (AI unconfigured): Your response is quite short. Expand on core mechanisms, trade-offs, and a concrete example.'
        : `Deterministic evaluation (AI unconfigured): Covered ${matchedPoints.length}/${expectedPoints.length || 1} expected rubric points across ${wordCount} words.`,
    evidence: `Word count: ${wordCount}. Matched ${matchedPoints.length} of ${expectedPoints.length} expected points.`,
    missingPoints: missingPoints.slice(0, 5),
    incorrectConcepts: [],
    suggestedAnswer: expectedPoints.length
      ? `A strong answer should cover: ${expectedPoints.join('; ')}.`
      : 'Define the core concept clearly, explain why/how it works, and anchor with a concrete example.',
    suggestedStructure: '1) Core definition / direct answer -> 2) Mechanism or STAR steps -> 3) Trade-offs / edge cases -> 4) Concrete example.',
    topicsToRevise: missingPoints.length > 0 ? [question.topic || 'Core Concepts'] : [],
    source: 'deterministic_fallback'
  };
}

export async function getInterviewMetadata() {
  const [categoryCounts, difficultyCounts, companyCounts, totalActive] = await Promise.all([
    InterviewQuestion.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]),
    InterviewQuestion.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]),
    InterviewQuestion.aggregate([
      { $match: { isActive: true, companyTag: { $ne: '' } } },
      { $group: { _id: '$companyTag', count: { $sum: 1 } } }
    ]),
    InterviewQuestion.countDocuments({ isActive: true })
  ]);

  const categoryMap = Object.fromEntries(categoryCounts.map((c) => [c._id, c.count]));

  return {
    totalActive,
    categories: INTERVIEW_CATEGORIES.map((id) => ({
      id,
      label: CATEGORY_LABELS[id] || id,
      count: categoryMap[id] || 0
    })),
    difficulties: Object.fromEntries(difficultyCounts.map((d) => [d._id, d.count])),
    companies: COMPANY_TRACKS.map((name) => ({
      name,
      count: companyCounts.find((c) => c._id === name)?.count || 0
    }))
  };
}

export async function listInterviewBankQuestions(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { isActive: true };
  if (query.category && query.category !== 'all') filter.category = query.category;
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.companyTag) filter.companyTag = new RegExp(escapeRegex(query.companyTag.trim()), 'i');
  if (query.search) filter.questionText = new RegExp(escapeRegex(query.search.trim()), 'i');

  const [items, total] = await Promise.all([
    InterviewQuestion.find(filter).sort({ category: 1, difficulty: 1, questionCode: 1 }).skip(skip).limit(limit).lean(),
    InterviewQuestion.countDocuments(filter)
  ]);

  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function createInterviewSession(userId, config) {
  const count = Math.min(25, Math.max(1, config.questionCount || 5));
  const difficulty = config.difficulty || 'medium';
  const interviewType = config.interviewType || 'technical';
  const category = config.category || 'all';
  const companyTag = config.companyTag || '';

  const progress = await UserPracticeProgress.findOne({ userId }).lean();
  const recentSet = new Set((progress?.recentInterviewQuestionIds || []).map((id) => String(id)));

  // Build strict database query matching requested interview category/type/difficulty/company
  const filter = { isActive: true, difficulty };
  if (category && category !== 'all') {
    filter.category = category;
  } else if (interviewType === 'hr') {
    filter.category = 'hr';
  } else if (interviewType === 'behavioral') {
    filter.category = 'hr';
  } else if (interviewType === 'project_based') {
    filter.category = 'project_based';
  } else if (interviewType === 'company_specific') {
    filter.category = 'company_specific';
  } else if (interviewType === 'technical') {
    filter.category = {
      $in: [
        'programming_fundamentals',
        'dsa',
        'dbms_sql',
        'operating_systems',
        'computer_networks',
        'software_engineering_web'
      ]
    };
  }
  if (companyTag) {
    filter.companyTag = new RegExp(`^${escapeRegex(companyTag.trim())}$`, 'i');
  }

  let candidateDocs = await InterviewQuestion.find(filter).lean();

  // If a specific company has fewer than `count` in one difficulty, widen difficulty within that company first
  if (candidateDocs.length < count && companyTag) {
    const companyWide = await InterviewQuestion.find({ isActive: true, companyTag: new RegExp(`^${escapeRegex(companyTag.trim())}$`, 'i') }).lean();
    const seen = new Set(candidateDocs.map((d) => String(d._id)));
    for (const d of companyWide) {
      if (!seen.has(String(d._id))) {
        candidateDocs.push(d);
        seen.add(String(d._id));
      }
    }
  }

  // If still fewer than count in a narrow category/difficulty, widen difficulty within the same category
  if (candidateDocs.length < count) {
    const widenedFilter = { ...filter };
    delete widenedFilter.difficulty;
    const more = await InterviewQuestion.find(widenedFilter).lean();
    const seen = new Set(candidateDocs.map((d) => String(d._id)));
    for (const d of more) {
      if (!seen.has(String(d._id))) {
        candidateDocs.push(d);
        seen.add(String(d._id));
      }
    }
  }

  // Prioritize unattempted questions to eliminate repetitive interviews across sessions
  const unseen = shuffleArray(candidateDocs.filter((q) => !recentSet.has(String(q._id))));
  const previouslySeen = shuffleArray(candidateDocs.filter((q) => recentSet.has(String(q._id))));
  const orderedPool = [...unseen, ...previouslySeen];

  // Guarantee no duplicate questions inside a single session
  let selectedDocs = orderedPool.slice(0, count);
  let questions = [];
  let providerMeta = { provider: 'curated-question-bank', model: '' };

  // Project-based resume grounding (uses real user resume/projects, never fabricates)
  const projectCtx =
    interviewType === 'project_based' || category === 'project_based'
      ? await getUserActualProjectContext(userId)
      : null;

  const aiProvider = getAIProvider();
  if (
    aiProvider &&
    aiProvider.isConfigured() &&
    (interviewType === 'project_based' || category === 'project_based') &&
    projectCtx &&
    (projectCtx.projects.length > 0 || projectCtx.resumeExcerpt.length > 60)
  ) {
    try {
      const res = await aiProvider.generateStructured({
        systemPrompt: `You are a technical interviewer asking ${count} project-defense questions based strictly on the student's actual projects and resume excerpt below.
CRITICAL:
- NEVER invent projects, metrics, employers, or technologies the student did not list.
- Focus on architecture, stack trade-offs, APIs, databases, error handling, and scaling.
- Difficulty: ${difficulty}. Return strict JSON.`,
        userPrompt: `Saved Projects: ${projectCtx.projects.join('; ') || 'See resume excerpt'}\nResume Excerpt:\n${projectCtx.resumeExcerpt}`,
        schema: generatedQuestionsSchema,
        promptVersion: 'project-interview-v2',
        schemaVersion: '1.0'
      });
      questions = res.data.questions.slice(0, count).map((q) => ({
        questionId: crypto.randomUUID(),
        bankQuestionId: null,
        prompt: q.prompt,
        category: 'project_based',
        topic: q.topic,
        difficulty,
        companyTag: '',
        sourceLabel: 'general_practice',
        expectedPoints: q.expectedPoints,
        evaluationCriteria: ['Architecture clarity', 'Real trade-offs', 'Technical depth']
      }));
      providerMeta = { provider: res.meta.provider, model: res.meta.model };
    } catch {
      // Fall back cleanly to curated database bank
    }
  }

  if (questions.length === 0) {
    questions = selectedDocs.map((doc, idx) => {
      let prompt = doc.questionText;
      if (idx === 0 && projectCtx?.projects?.length > 0 && doc.category === 'project_based') {
        prompt = `Regarding your project "${projectCtx.projects[0]}": ${doc.questionText}`;
      }
      return {
        questionId: crypto.randomUUID(),
        bankQuestionId: doc._id,
        prompt,
        category: doc.category,
        topic: doc.subcategory,
        difficulty: doc.difficulty,
        companyTag: doc.companyTag || '',
        sourceLabel: doc.sourceLabel || 'general_practice',
        expectedPoints: doc.expectedAnswerPoints || [],
        evaluationCriteria: doc.evaluationCriteria || []
      };
    });
  }

  // Record selected bank question IDs in UserPracticeProgress to avoid repeating in next session
  const selectedBankIds = questions.map((q) => q.bankQuestionId).filter(Boolean);
  if (selectedBankIds.length > 0) {
    const existingIds = (progress?.recentInterviewQuestionIds || []).map((id) => String(id));
    const merged = Array.from(new Set([...selectedBankIds.map(String), ...existingIds])).slice(0, 120);
    await UserPracticeProgress.findOneAndUpdate(
      { userId },
      { $set: { recentInterviewQuestionIds: merged } },
      { upsert: true }
    );
  }

  const interview = await Interview.create({
    userId,
    configuration: {
      ...config,
      questionCount: questions.length,
      durationMinutes: config.durationMinutes || Math.max(5, Math.ceil((questions.length * (config.timePerQuestionSeconds || 180)) / 60))
    },
    status: 'in_progress',
    questions,
    evaluationSummary: {
      evaluationMode: aiProvider && aiProvider.isConfigured() ? 'gemini_ai' : 'deterministic_fallback',
      providerMeta
    }
  });

  return interview.toObject();
}

export async function listInterviews(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const [items, total] = await Promise.all([
    Interview.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Interview.countDocuments({ userId })
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function getInterviewById(userId, interviewId) {
  const doc = await Interview.findOne({ _id: interviewId, userId }).lean();
  if (!doc) throw Errors.notFound('Interview session not found');
  return doc;
}

export async function saveInterviewDraft(userId, interviewId, { draftAnswers, currentQuestionIndex, elapsedSeconds }) {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) throw Errors.notFound('Interview session not found');
  if (interview.status === 'completed') return interview.toObject();

  if (draftAnswers && typeof draftAnswers === 'object') {
    interview.draftAnswers = { ...(interview.draftAnswers || {}), ...draftAnswers };
    interview.markModified('draftAnswers');
  }
  if (typeof currentQuestionIndex === 'number') {
    interview.currentQuestionIndex = Math.max(0, Math.min(interview.questions.length - 1, currentQuestionIndex));
  }
  if (typeof elapsedSeconds === 'number' && elapsedSeconds >= 0) {
    interview.elapsedSeconds = elapsedSeconds;
  }
  await interview.save();
  return interview.toObject();
}

export async function submitInterviewAnswer(userId, interviewId, { questionId, answerText = '', skipped = false, timeSpentSeconds = 0 }) {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) throw Errors.notFound('Interview session not found');
  if (interview.status === 'completed') {
    throw Errors.badRequest('This interview session has already been completed');
  }

  const question = interview.questions.find((q) => q.questionId === questionId);
  if (!question) throw Errors.notFound('Question not found in this interview session');

  let evaluation;
  if (skipped || !answerText.trim()) {
    evaluation = {
      technicalAccuracy: 0,
      clarity: 0,
      relevance: 0,
      completeness: 0,
      problemSolving: 0,
      score: 0,
      feedback: skipped ? 'Question was skipped.' : 'No answer was submitted.',
      evidence: 'Skipped / empty response',
      missingPoints: question.expectedPoints || [],
      incorrectConcepts: [],
      suggestedAnswer: (question.expectedPoints || []).join('; '),
      suggestedStructure: 'Use definition -> reasoning -> concrete example.',
      topicsToRevise: [question.topic],
      source: 'deterministic_fallback'
    };
  } else {
    const aiProvider = getAIProvider();
    if (aiProvider && aiProvider.isConfigured()) {
      try {
        const res = await aiProvider.generateStructured({
          systemPrompt: `Evaluate a student's mock interview answer against the expected answer points.
Score 0-10 on technicalAccuracy, clarity, relevance, completeness, and problemSolving.
Include missingPoints[], incorrectConcepts[], suggestedAnswer, suggestedStructure, and topicsToRevise[].
CRITICAL: Never infer personality, confidence, honesty, or emotion from tone/appearance. Base feedback strictly on text provided. Return JSON.`,
          userPrompt: `Category: ${question.category} (${question.topic}) | Difficulty: ${question.difficulty}\nQuestion: ${question.prompt}\nExpected Answer Points: ${(question.expectedPoints || []).join('; ')}\n\nStudent Answer:\n${answerText.slice(0, 4000)}`,
          schema: answerEvalSchema,
          promptVersion: 'interview-eval-v2',
          schemaVersion: '1.0'
        });
        const d = res.data;
        const score = Math.round(((d.technicalAccuracy + d.clarity + d.relevance + d.completeness + d.problemSolving) / 5) * 10);
        evaluation = { ...d, score, source: 'ai' };
      } catch {
        evaluation = deterministicEvaluateAnswer(answerText, question);
      }
    } else {
      evaluation = deterministicEvaluateAnswer(answerText, question);
    }
  }

  // Persist draft too
  interview.draftAnswers = { ...(interview.draftAnswers || {}), [questionId]: answerText };
  interview.markModified('draftAnswers');

  const existingIdx = interview.answers.findIndex((a) => a.questionId === questionId);
  const answerRecord = {
    questionId,
    answerText,
    skipped,
    timeSpentSeconds,
    answeredAt: new Date(),
    evaluation
  };

  if (existingIdx >= 0) {
    interview.answers[existingIdx] = answerRecord;
  } else {
    interview.answers.push(answerRecord);
  }

  interview.currentQuestionIndex = Math.min(interview.questions.length - 1, interview.answers.length);
  interview.elapsedSeconds += timeSpentSeconds;
  await interview.save();

  return interview.toObject();
}

export async function togglePauseInterview(userId, interviewId, action) {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) throw Errors.notFound('Interview session not found');
  if (interview.status === 'completed') {
    throw Errors.badRequest('Completed interviews cannot be paused or resumed');
  }

  if (action === 'pause') {
    interview.status = 'paused';
    interview.pausedAt = new Date();
  } else if (action === 'resume') {
    interview.status = 'in_progress';
    interview.pausedAt = null;
  }
  await interview.save();
  return interview.toObject();
}

export async function completeInterviewSession(userId, interviewId) {
  const interview = await Interview.findOne({ _id: interviewId, userId });
  if (!interview) throw Errors.notFound('Interview session not found');

  // Auto-evaluate any drafted-but-not-submitted questions before finalizing
  const answeredIds = new Set((interview.answers || []).map((a) => a.questionId));
  for (const q of interview.questions) {
    if (!answeredIds.has(q.questionId)) {
      const draft = (interview.draftAnswers || {})[q.questionId] || '';
      const evalResult = draft.trim()
        ? deterministicEvaluateAnswer(draft, q)
        : {
            technicalAccuracy: 0,
            clarity: 0,
            relevance: 0,
            completeness: 0,
            problemSolving: 0,
            score: 0,
            feedback: 'Not attempted before interview completion.',
            evidence: 'Unanswered',
            missingPoints: q.expectedPoints || [],
            incorrectConcepts: [],
            suggestedAnswer: (q.expectedPoints || []).join('; '),
            suggestedStructure: 'Define core concept -> mechanism -> example.',
            topicsToRevise: [q.topic],
            source: 'deterministic_fallback'
          };
      interview.answers.push({
        questionId: q.questionId,
        answerText: draft,
        skipped: !draft.trim(),
        timeSpentSeconds: 0,
        answeredAt: new Date(),
        evaluation: evalResult
      });
    }
  }

  const answered = interview.answers || [];
  const totalQuestions = interview.questions.length || 1;
  const sumScores = answered.reduce((sum, a) => sum + (a.evaluation?.score || 0), 0);
  const totalScore = Math.round(sumScores / totalQuestions);

  const topicsToRevise = Array.from(
    new Set(
      answered
        .filter((a) => (a.evaluation?.score || 0) < 70)
        .flatMap((a) => a.evaluation?.topicsToRevise || [])
    )
  );

  const strengths = answered
    .filter((a) => (a.evaluation?.score || 0) >= 70)
    .map((a) => `Strong response on ${interview.questions.find((q) => q.questionId === a.questionId)?.topic || 'topic'} (${a.evaluation.score}/100)`);

  const improvementAreas = answered
    .filter((a) => (a.evaluation?.score || 0) < 70)
    .map((a) => `Needs deeper clarity/coverage on ${interview.questions.find((q) => q.questionId === a.questionId)?.topic || 'topic'} (${a.evaluation?.score || 0}/100)`);

  const currDiff = interview.configuration?.difficulty || 'medium';
  const recommendedNextDifficulty =
    totalScore >= 80 ? (currDiff === 'easy' ? 'medium' : 'hard') : totalScore < 50 ? (currDiff === 'hard' ? 'medium' : 'easy') : currDiff;

  const usedAi = answered.some((a) => a.evaluation?.source === 'ai');

  interview.status = 'completed';
  interview.totalScore = totalScore;
  interview.completedAt = new Date();
  if (!interview.evaluationSummary) {
    interview.evaluationSummary = {};
  }
  interview.evaluationSummary.evaluationMode = usedAi ? 'gemini_ai' : 'deterministic_fallback';
  interview.evaluationSummary.overallFeedback =
    totalScore >= 75
      ? 'Strong interview performance with clear reasoning and solid coverage of expected points.'
      : totalScore >= 50
      ? 'Solid baseline performance. Focus on covering missing technical points and concrete examples.'
      : 'Good practice attempt. Review the suggested answer points and revise the highlighted topics below.';
  interview.evaluationSummary.strengths = strengths.length
    ? strengths
    : ['Completed the mock interview session under timed conditions.'];
  interview.evaluationSummary.improvementAreas = improvementAreas;
  interview.evaluationSummary.topicsToRevise = topicsToRevise;
  interview.evaluationSummary.recommendedNextDifficulty = recommendedNextDifficulty;

  await interview.save();
  return interview.toObject();
}
