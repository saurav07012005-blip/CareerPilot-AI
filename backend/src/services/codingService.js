import { CodingQuestion } from '../models/CodingQuestion.js';
import { CodingSubmission } from '../models/CodingSubmission.js';
import { UserPracticeProgress } from '../models/UserPracticeProgress.js';
import { executeWithJudge0, getJudge0Status } from '../providers/judge0Provider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { escapeRegex } from '../utils/sanitize.js';

const DSA_ROADMAP_STRUCTURE = {
  beginner: ['Arrays', 'Strings', 'Mathematics', 'Binary Search', 'Sorting', 'Bit Manipulation', 'Recursion'],
  intermediate: ['Hashing', 'Two Pointers', 'Sliding Window', 'Linked Lists', 'Stack', 'Queue', 'Trees', 'Binary Search Trees', 'Heaps', 'SQL Problems'],
  advanced: ['Graphs', 'Backtracking', 'Greedy Algorithms', 'Dynamic Programming']
};

const DIFFICULTY_RANK = { easy: 1, medium: 2, hard: 3 };

function computeStreakDays(dates) {
  if (!dates.length) return 0;
  const uniqueDays = Array.from(
    new Set(dates.map((d) => new Date(d).toISOString().slice(0, 10)))
  ).sort((a, b) => (a > b ? -1 : 1));

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (uniqueDays[0] !== today && uniqueDays[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1]);
    const curr = new Date(uniqueDays[i]);
    const diffDays = Math.round((prev - curr) / 86400000);
    if (diffDays === 1) streak += 1;
    else break;
  }
  return streak;
}

export async function getCodingMetadata(userId) {
  const [topicAgg, diffAgg, companyAgg, allActiveIds, acceptedSubs, progress] = await Promise.all([
    CodingQuestion.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$topic', count: { $sum: 1 } } }
    ]),
    CodingQuestion.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]),
    CodingQuestion.aggregate([
      { $match: { status: 'active' } },
      { $unwind: '$companyTags' },
      { $group: { _id: '$companyTags', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    CodingQuestion.find({ status: 'active' }).select('topic difficulty roadmapTier').lean(),
    CodingSubmission.find({ userId, status: 'accepted' }).select('questionId submittedAt').lean(),
    UserPracticeProgress.findOne({ userId }).lean()
  ]);

  const solvedSet = new Set(acceptedSubs.map((s) => String(s.questionId)));

  const topicSolvedMap = {};
  const diffSolvedMap = { easy: 0, medium: 0, hard: 0 };

  for (const q of allActiveIds) {
    if (solvedSet.has(String(q._id))) {
      topicSolvedMap[q.topic] = (topicSolvedMap[q.topic] || 0) + 1;
      if (diffSolvedMap[q.difficulty] !== undefined) diffSolvedMap[q.difficulty] += 1;
    }
  }

  const topicCountMap = Object.fromEntries(topicAgg.map((t) => [t._id, t.count]));
  const diffCountMap = Object.fromEntries(diffAgg.map((d) => [d._id, d.count]));

  const roadmap = Object.entries(DSA_ROADMAP_STRUCTURE).map(([tier, topics]) => ({
    tier,
    topics: topics.map((t) => ({
      topic: t,
      total: topicCountMap[t] || 0,
      solved: topicSolvedMap[t] || 0
    }))
  }));

  return {
    totalQuestions: allActiveIds.length,
    solvedCount: solvedSet.size,
    streakDays: computeStreakDays(acceptedSubs.map((s) => s.submittedAt)),
    bookmarkedCount: progress?.codingBookmarks?.length || 0,
    revisionCount: progress?.codingRevisionMarks?.length || 0,
    recentAttemptedCount: progress?.codingRecentAttemptedIds?.length || 0,
    topics: topicAgg.map((t) => ({ topic: t._id, total: t.count, solved: topicSolvedMap[t._id] || 0 })).sort((a, b) => a.topic.localeCompare(b.topic)),
    difficulties: {
      easy: { total: diffCountMap.easy || 0, solved: diffSolvedMap.easy },
      medium: { total: diffCountMap.medium || 0, solved: diffSolvedMap.medium },
      hard: { total: diffCountMap.hard || 0, solved: diffSolvedMap.hard }
    },
    companies: companyAgg.map((c) => ({ company: c._id, count: c.count })),
    roadmap
  };
}

export async function listCodingQuestions(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 25, maxLimit: 100 });
  const filter = { status: 'active' };
  if (query.topic) filter.topic = new RegExp(`^${escapeRegex(query.topic.trim())}$`, 'i');
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.company) filter.companyTags = new RegExp(escapeRegex(query.company.trim()), 'i');
  if (query.roadmapTier) filter.roadmapTier = query.roadmapTier;
  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: rx }, { topic: rx }, { problemCode: rx }];
  }

  const [progress, acceptedSubs] = await Promise.all([
    UserPracticeProgress.findOne({ userId }).lean(),
    CodingSubmission.find({ userId, status: 'accepted' }).select('questionId submittedAt').lean()
  ]);

  const bookmarkSet = new Set((progress?.codingBookmarks || []).map((id) => String(id)));
  const revisionSet = new Set((progress?.codingRevisionMarks || []).map((id) => String(id)));
  const recentSet = new Set((progress?.codingRecentAttemptedIds || []).map((id) => String(id)));
  const solvedSet = new Set(acceptedSubs.map((s) => String(s.questionId)));

  if (query.onlyBookmarked === 'true') {
    filter._id = { $in: Array.from(bookmarkSet) };
  } else if (query.onlyRevision === 'true') {
    filter._id = { $in: Array.from(revisionSet) };
  }

  let allMatching = await CodingQuestion.find(filter)
    .select('-testCases -referenceSolutions')
    .sort({ isDailyChallenge: -1, problemCode: 1, createdAt: 1 })
    .lean();

  if (query.sort === 'difficulty_asc') {
    allMatching.sort((a, b) => (DIFFICULTY_RANK[a.difficulty] || 2) - (DIFFICULTY_RANK[b.difficulty] || 2));
  } else if (query.sort === 'difficulty_desc') {
    allMatching.sort((a, b) => (DIFFICULTY_RANK[b.difficulty] || 2) - (DIFFICULTY_RANK[a.difficulty] || 2));
  }

  const total = allMatching.length;
  const paged = allMatching.slice(skip, skip + limit);

  const items = paged.map((q) => ({
    ...q,
    isBookmarked: bookmarkSet.has(String(q._id)),
    isRevisionMarked: revisionSet.has(String(q._id)),
    isRecentlyAttempted: recentSet.has(String(q._id)),
    isSolved: solvedSet.has(String(q._id))
  }));

  const streakDays = computeStreakDays(acceptedSubs.map((s) => s.submittedAt));
  const totalActive = await CodingQuestion.countDocuments({ status: 'active' });

  return {
    items,
    stats: {
      solvedCount: solvedSet.size,
      totalQuestions: totalActive,
      filteredTotal: total,
      streakDays,
      bookmarkedCount: bookmarkSet.size,
      revisionCount: revisionSet.size
    },
    providerStatus: getJudge0Status(),
    meta: buildPaginationMeta({ page, limit, total })
  };
}

export async function getRandomCodingQuestion(userId, query = {}) {
  const filter = { status: 'active' };
  if (query.topic) filter.topic = new RegExp(`^${escapeRegex(query.topic.trim())}$`, 'i');
  if (query.difficulty) filter.difficulty = query.difficulty;
  const candidates = await CodingQuestion.find(filter).select('_id').lean();
  if (!candidates.length) throw Errors.notFound('No coding problems match your filter');
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return getCodingQuestion(userId, String(pick._id));
}

export async function getCodingQuestion(userId, idOrSlug) {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const query = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };
  const question = await CodingQuestion.findOne({ ...query, status: 'active' }).lean();
  if (!question) throw Errors.notFound('Coding question not found');

  const [progress, submissions] = await Promise.all([
    UserPracticeProgress.findOne({ userId }).lean(),
    CodingSubmission.find({ userId, questionId: question._id }).sort({ submittedAt: -1 }).limit(15).lean()
  ]);

  const publicTestCases = (question.testCases || []).filter((tc) => !tc.isHidden);
  const isBookmarked = (progress?.codingBookmarks || []).some((b) => String(b) === String(question._id));
  const isRevisionMarked = (progress?.codingRevisionMarks || []).some((b) => String(b) === String(question._id));
  const personalNote = (progress?.codingNotes || []).find((n) => String(n.questionId) === String(question._id))?.note || '';
  const isSolved = submissions.some((s) => s.status === 'accepted');

  // Strip hidden test cases and raw reference solutions from standard payload (editorial explains approach)
  const safeQuestion = { ...question };
  delete safeQuestion.referenceSolutions;

  return {
    question: {
      ...safeQuestion,
      testCases: publicTestCases,
      hiddenTestCount: (question.testCases || []).filter((tc) => tc.isHidden).length,
      isBookmarked,
      isRevisionMarked,
      personalNote,
      isSolved
    },
    recentSubmissions: submissions,
    providerStatus: getJudge0Status()
  };
}

export async function toggleCodingBookmark(userId, questionId) {
  const question = await CodingQuestion.findById(questionId).lean();
  if (!question) throw Errors.notFound('Coding question not found');

  let progress = await UserPracticeProgress.findOne({ userId });
  if (!progress) progress = new UserPracticeProgress({ userId });

  const exists = progress.codingBookmarks.some((b) => String(b) === String(questionId));
  if (exists) {
    progress.codingBookmarks = progress.codingBookmarks.filter((b) => String(b) !== String(questionId));
  } else {
    progress.codingBookmarks.push(question._id);
  }
  await progress.save();
  return { bookmarked: !exists, questionId };
}

export async function toggleCodingRevision(userId, questionId) {
  const question = await CodingQuestion.findById(questionId).lean();
  if (!question) throw Errors.notFound('Coding question not found');

  let progress = await UserPracticeProgress.findOne({ userId });
  if (!progress) progress = new UserPracticeProgress({ userId });

  const exists = progress.codingRevisionMarks.some((b) => String(b) === String(questionId));
  if (exists) {
    progress.codingRevisionMarks = progress.codingRevisionMarks.filter((b) => String(b) !== String(questionId));
  } else {
    progress.codingRevisionMarks.push(question._id);
  }
  await progress.save();
  return { revisionMarked: !exists, questionId };
}

export async function saveCodingNote(userId, questionId, note) {
  const question = await CodingQuestion.findById(questionId).lean();
  if (!question) throw Errors.notFound('Coding question not found');

  let progress = await UserPracticeProgress.findOne({ userId });
  if (!progress) progress = new UserPracticeProgress({ userId });

  const idx = progress.codingNotes.findIndex((n) => String(n.questionId) === String(questionId));
  if (idx >= 0) {
    progress.codingNotes[idx].note = note;
    progress.codingNotes[idx].updatedAt = new Date();
  } else {
    progress.codingNotes.push({ questionId: question._id, note, updatedAt: new Date() });
  }
  await progress.save();
  return { questionId, note };
}

export async function submitCodingSolution(userId, { questionId, language, sourceCode, mode = 'submit' }) {
  const question = await CodingQuestion.findOne({ _id: questionId, status: 'active' }).lean();
  if (!question) throw Errors.notFound('Coding question not found');

  if (!question.supportedLanguages.includes(language)) {
    throw Errors.badRequest(`Language ${language} is not enabled for this problem`);
  }

  // Record recently attempted question persistently
  const progress = await UserPracticeProgress.findOne({ userId });
  const prevRecent = (progress?.codingRecentAttemptedIds || []).map(String).filter((id) => id !== String(question._id));
  await UserPracticeProgress.findOneAndUpdate(
    { userId },
    { $set: { codingRecentAttemptedIds: [question._id, ...prevRecent].slice(0, 30) } },
    { upsert: true }
  );

  const testCasesToExecute =
    mode === 'run'
      ? (question.testCases || []).filter((tc) => !tc.isHidden).slice(0, 2)
      : question.testCases || [];

  const execResult = await executeWithJudge0({
    language,
    sourceCode,
    testCases: testCasesToExecute
  });

  if (!execResult.configured) {
    return {
      executed: false,
      providerStatus: getJudge0Status(),
      message: execResult.message
    };
  }

  const submission = await CodingSubmission.create({
    userId,
    questionId: question._id,
    language,
    sourceCode,
    mode,
    providerName: 'judge0',
    providerToken: execResult.providerToken || '',
    status: execResult.status,
    resultsSummary: execResult.resultsSummary || {
      passedCount: 0,
      totalCount: testCasesToExecute.length,
      stderr: execResult.message || ''
    }
  });

  return {
    executed: true,
    submission: submission.toObject(),
    providerStatus: getJudge0Status()
  };
}

export async function listUserSubmissions(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { userId };
  if (query.questionId) filter.questionId = query.questionId;

  const [items, total] = await Promise.all([
    CodingSubmission.find(filter)
      .populate('questionId', 'title slug difficulty topic problemCode')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CodingSubmission.countDocuments(filter)
  ]);

  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}
