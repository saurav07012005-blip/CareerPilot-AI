import { AptitudeQuestion, APTITUDE_CATEGORIES } from '../models/AptitudeQuestion.js';
import { QuizResult } from '../models/QuizResult.js';
import { UserPracticeProgress } from '../models/UserPracticeProgress.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { escapeRegex } from '../utils/sanitize.js';

const CATEGORY_LABELS = {
  quantitative: 'Quantitative Aptitude',
  logical: 'Logical Reasoning',
  verbal: 'Verbal Ability',
  data_interpretation: 'Data Interpretation',
  technical: 'Technical Aptitude'
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildFilter({ category, topic, difficulty, companyTag }) {
  const filter = { status: 'active' };
  if (category && category !== 'mixed') filter.category = category;
  if (topic && topic !== 'All') filter.topic = new RegExp(`^${escapeRegex(topic.trim())}$`, 'i');
  if (difficulty && difficulty !== 'mixed') filter.difficulty = difficulty;
  if (companyTag) filter.companyTag = new RegExp(escapeRegex(companyTag.trim()), 'i');
  return filter;
}

export async function getAptitudeMetadata() {
  const [catAgg, topicAgg, totalActive] = await Promise.all([
    AptitudeQuestion.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]),
    AptitudeQuestion.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: { category: '$category', topic: '$topic', difficulty: '$difficulty' },
          count: { $sum: 1 }
        }
      }
    ]),
    AptitudeQuestion.countDocuments({ status: 'active' })
  ]);

  const topicMap = new Map();
  for (const row of topicAgg) {
    const key = `${row._id.category}::${row._id.topic}`;
    if (!topicMap.has(key)) {
      topicMap.set(key, {
        category: row._id.category,
        topic: row._id.topic,
        total: 0,
        easy: 0,
        medium: 0,
        hard: 0
      });
    }
    const entry = topicMap.get(key);
    entry[row._id.difficulty] = row.count;
    entry.total += row.count;
  }

  const catCounts = Object.fromEntries(catAgg.map((c) => [c._id, c.count]));

  return {
    totalActive,
    categories: APTITUDE_CATEGORIES.map((id) => ({
      id,
      label: CATEGORY_LABELS[id] || id,
      count: catCounts[id] || 0
    })),
    topics: Array.from(topicMap.values()).sort((a, b) => a.category.localeCompare(b.category) || a.topic.localeCompare(b.topic))
  };
}

export async function countAvailableQuestions(query = {}) {
  const filter = buildFilter(query);
  const availableCount = await AptitudeQuestion.countDocuments(filter);
  return { availableCount };
}

export async function listAptitudeQuestions(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildFilter(query);

  const [progress, items, total] = await Promise.all([
    userId ? UserPracticeProgress.findOne({ userId }).lean() : null,
    // Never expose correctOption or explanation during browsing/quiz taking
    AptitudeQuestion.find(filter)
      .select('-correctOption -explanation -steps')
      .sort({ category: 1, topic: 1, difficulty: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AptitudeQuestion.countDocuments(filter)
  ]);

  const bookmarkSet = new Set((progress?.aptitudeBookmarks || []).map(String));
  const enriched = items.map((q) => ({ ...q, isBookmarked: bookmarkSet.has(String(q._id)) }));
  return { items: enriched, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function generateAptitudeQuiz(
  userId,
  {
    category = 'mixed',
    topic = '',
    difficulty = 'mixed',
    companyTag = '',
    questionCount = 10,
    timeLimitSeconds,
    negativeMarkingEnabled = false,
    negativeMarkPerWrong = 0.25
  }
) {
  const filter = buildFilter({ category, topic, difficulty, companyTag });
  const [pool, progress] = await Promise.all([
    AptitudeQuestion.find(filter).select('-correctOption -explanation -steps').lean(),
    UserPracticeProgress.findOne({ userId }).lean()
  ]);

  if (pool.length === 0) {
    throw Errors.notFound('No aptitude questions match the selected category, topic, and difficulty filters.');
  }

  if (questionCount > pool.length) {
    throw Errors.badRequest(
      `Only ${pool.length} unique question(s) are available for your selected filters. Please request ${pool.length} or fewer questions.`
    );
  }

  // Prioritize questions not seen in recent sessions to eliminate repetitive tests
  const recentSet = new Set((progress?.recentAptitudeQuestionIds || []).map(String));
  const unseen = shuffleArray(pool.filter((q) => !recentSet.has(String(q._id))));
  const seen = shuffleArray(pool.filter((q) => recentSet.has(String(q._id))));
  const selected = [...unseen, ...seen].slice(0, questionCount);

  // Randomize answer option order per question while saving index permutation for server grading
  const questionOptionOrders = {};
  const sanitizedQuestions = selected.map((q) => {
    const indices = q.options.map((_, i) => i);
    const shuffledOrder = shuffleArray(indices);
    questionOptionOrders[String(q._id)] = shuffledOrder;
    return {
      ...q,
      options: shuffledOrder.map((origIdx) => q.options[origIdx])
    };
  });

  const effectiveLimitSeconds = timeLimitSeconds || selected.length * 75;

  const quiz = await QuizResult.create({
    userId,
    category,
    topic: topic || 'All',
    difficulty,
    companyTag,
    questionIds: selected.map((q) => q._id),
    questionOptionOrders,
    negativeMarkingEnabled: Boolean(negativeMarkingEnabled),
    negativeMarkPerWrong: Boolean(negativeMarkingEnabled) ? Number(negativeMarkPerWrong) || 0.25 : 0,
    marksPerQuestion: 1,
    maxMarks: selected.length,
    totalQuestions: selected.length,
    timeLimitSeconds: effectiveLimitSeconds,
    status: 'in_progress'
  });

  // Track seen question IDs
  const newSeenIds = selected.map((q) => String(q._id));
  const prevSeenIds = (progress?.recentAptitudeQuestionIds || []).map(String);
  const mergedSeen = Array.from(new Set([...newSeenIds, ...prevSeenIds])).slice(0, 200);
  await UserPracticeProgress.findOneAndUpdate(
    { userId },
    { $set: { recentAptitudeQuestionIds: mergedSeen } },
    { upsert: true }
  );

  // Strip questionOptionOrders from client payload just in case
  const safeQuiz = quiz.toObject();
  delete safeQuiz.questionOptionOrders;

  return {
    quiz: safeQuiz,
    questions: sanitizedQuestions
  };
}

export async function saveQuizProgress(userId, quizId, { draftResponses, markedForReviewIds, durationSeconds }) {
  const quiz = await QuizResult.findOne({ _id: quizId, userId });
  if (!quiz) throw Errors.notFound('Quiz attempt not found');
  if (quiz.status === 'completed') return quiz.toObject();

  if (draftResponses && typeof draftResponses === 'object') {
    quiz.draftResponses = { ...(quiz.draftResponses || {}), ...draftResponses };
    quiz.markModified('draftResponses');
  }
  if (Array.isArray(markedForReviewIds)) {
    quiz.markedForReviewIds = markedForReviewIds.map(String);
  }
  if (typeof durationSeconds === 'number' && durationSeconds >= 0) {
    quiz.durationSeconds = durationSeconds;
  }
  await quiz.save();

  const safe = quiz.toObject();
  delete safe.questionOptionOrders;
  return safe;
}

export async function submitAptitudeQuiz(userId, quizId, { answers = [], durationSeconds = 0, autoSubmitted = false }) {
  const quiz = await QuizResult.findOne({ _id: quizId, userId });
  if (!quiz) throw Errors.notFound('Quiz attempt not found');
  if (quiz.status === 'completed') {
    throw Errors.badRequest('This quiz has already been submitted');
  }

  const [questions, progress] = await Promise.all([
    AptitudeQuestion.find({ _id: { $in: quiz.questionIds } })
      .select('+correctOption')
      .lean(),
    UserPracticeProgress.findOne({ userId }).lean()
  ]);

  const questionMap = new Map(questions.map((q) => [String(q._id), q]));
  const bookmarkSet = new Set((progress?.aptitudeBookmarks || []).map(String));

  // Merge provided answers with auto-saved draftResponses
  const answerLookup = new Map();
  for (const [qId, opt] of Object.entries(quiz.draftResponses || {})) {
    if (opt !== null && opt !== undefined) answerLookup.set(String(qId), { selectedOption: opt, timeSpentSeconds: 0 });
  }
  for (const a of answers) {
    answerLookup.set(String(a.questionId), {
      selectedOption: a.selectedOption,
      timeSpentSeconds: a.timeSpentSeconds || 0
    });
  }

  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  const responses = [];
  const topicBreakdown = {};
  const difficultyBreakdown = {};
  const detailedReview = [];

  for (const qId of quiz.questionIds) {
    const q = questionMap.get(String(qId));
    if (!q) continue;

    const entry = answerLookup.get(String(qId));
    const displayedSelection = entry?.selectedOption ?? null;
    const optionOrder = quiz.questionOptionOrders?.[String(qId)];

    // Map displayed option index back to canonical original option index
    let canonicalSelected = null;
    if (displayedSelection !== null && displayedSelection !== undefined) {
      if (Array.isArray(optionOrder) && optionOrder[Number(displayedSelection)] !== undefined) {
        canonicalSelected = optionOrder[Number(displayedSelection)];
      } else {
        canonicalSelected = Number(displayedSelection);
      }
    }

    const isAttempted = canonicalSelected !== null;
    const isCorrect = isAttempted && canonicalSelected === q.correctOption;

    if (!isAttempted) unattemptedCount += 1;
    else if (isCorrect) correctCount += 1;
    else incorrectCount += 1;

    if (!topicBreakdown[q.topic]) topicBreakdown[q.topic] = { correct: 0, total: 0, accuracy: 0 };
    topicBreakdown[q.topic].total += 1;
    if (isCorrect) topicBreakdown[q.topic].correct += 1;

    if (!difficultyBreakdown[q.difficulty]) difficultyBreakdown[q.difficulty] = { correct: 0, total: 0, accuracy: 0 };
    difficultyBreakdown[q.difficulty].total += 1;
    if (isCorrect) difficultyBreakdown[q.difficulty].correct += 1;

    responses.push({
      questionId: q._id,
      selectedOption: canonicalSelected,
      correctOption: q.correctOption,
      isCorrect,
      isAttempted,
      timeSpentSeconds: entry?.timeSpentSeconds || 0,
      topic: q.topic,
      difficulty: q.difficulty
    });

    detailedReview.push({
      questionId: q._id,
      question: q.question,
      options: q.options,
      selectedOption: canonicalSelected,
      correctOption: q.correctOption,
      isCorrect,
      isAttempted,
      status: !isAttempted ? 'unattempted' : isCorrect ? 'correct' : 'incorrect',
      explanation: q.explanation,
      steps: q.steps || [],
      topic: q.topic,
      category: q.category,
      difficulty: q.difficulty,
      timeSpentSeconds: entry?.timeSpentSeconds || 0,
      isBookmarked: bookmarkSet.has(String(q._id)),
      sourceLabel: q.sourceLabel
    });
  }

  for (const t of Object.values(topicBreakdown)) {
    t.accuracy = Math.round((t.correct / Math.max(1, t.total)) * 100);
  }
  for (const d of Object.values(difficultyBreakdown)) {
    d.accuracy = Math.round((d.correct / Math.max(1, d.total)) * 100);
  }

  const totalQuestions = responses.length || quiz.totalQuestions || 1;
  const attemptedCount = correctCount + incorrectCount;
  const accuracy = Math.round((correctCount / totalQuestions) * 100);
  const penalty = quiz.negativeMarkingEnabled ? incorrectCount * (quiz.negativeMarkPerWrong || 0.25) : 0;
  const totalMarks = Number((correctCount * (quiz.marksPerQuestion || 1) - penalty).toFixed(2));

  quiz.responses = responses;
  quiz.score = correctCount;
  quiz.correctCount = correctCount;
  quiz.incorrectCount = incorrectCount;
  quiz.unattemptedCount = unattemptedCount;
  quiz.attemptedCount = attemptedCount;
  quiz.totalMarks = totalMarks;
  quiz.maxMarks = totalQuestions * (quiz.marksPerQuestion || 1);
  quiz.totalQuestions = totalQuestions;
  quiz.accuracy = accuracy;
  quiz.topicBreakdown = topicBreakdown;
  quiz.difficultyBreakdown = difficultyBreakdown;
  quiz.durationSeconds = durationSeconds;
  quiz.autoSubmitted = Boolean(autoSubmitted);
  quiz.status = 'completed';
  quiz.completedAt = new Date();
  await quiz.save();

  const safeResult = quiz.toObject();
  delete safeResult.questionOptionOrders;

  return {
    result: safeResult,
    detailedReview
  };
}

export async function retryIncorrectFromQuiz(userId, pastQuizId) {
  const past = await QuizResult.findOne({ _id: pastQuizId, userId, status: 'completed' }).lean();
  if (!past) throw Errors.notFound('Completed quiz not found');

  const wrongIds = (past.responses || [])
    .filter((r) => !r.isCorrect)
    .map((r) => r.questionId);

  if (wrongIds.length === 0) {
    throw Errors.badRequest('All questions in this quiz were answered correctly! Nothing to retry.');
  }

  const questions = await AptitudeQuestion.find({ _id: { $in: wrongIds }, status: 'active' })
    .select('-correctOption -explanation -steps')
    .lean();

  if (questions.length === 0) {
    throw Errors.notFound('No active questions available to retry.');
  }

  const shuffledQs = shuffleArray(questions);
  const questionOptionOrders = {};
  const sanitized = shuffledQs.map((q) => {
    const order = shuffleArray(q.options.map((_, i) => i));
    questionOptionOrders[String(q._id)] = order;
    return { ...q, options: order.map((idx) => q.options[idx]) };
  });

  const quiz = await QuizResult.create({
    userId,
    category: past.category,
    topic: `Retry (${past.topic})`,
    difficulty: past.difficulty,
    questionIds: shuffledQs.map((q) => q._id),
    questionOptionOrders,
    negativeMarkingEnabled: past.negativeMarkingEnabled,
    negativeMarkPerWrong: past.negativeMarkPerWrong,
    marksPerQuestion: 1,
    maxMarks: shuffledQs.length,
    totalQuestions: shuffledQs.length,
    timeLimitSeconds: shuffledQs.length * 75,
    status: 'in_progress'
  });

  const safeQuiz = quiz.toObject();
  delete safeQuiz.questionOptionOrders;
  return { quiz: safeQuiz, questions: sanitized };
}

export async function toggleAptitudeBookmark(userId, questionId) {
  const q = await AptitudeQuestion.findById(questionId).lean();
  if (!q) throw Errors.notFound('Aptitude question not found');

  let progress = await UserPracticeProgress.findOne({ userId });
  if (!progress) progress = new UserPracticeProgress({ userId });

  const exists = progress.aptitudeBookmarks.some((id) => String(id) === String(questionId));
  if (exists) {
    progress.aptitudeBookmarks = progress.aptitudeBookmarks.filter((id) => String(id) !== String(questionId));
  } else {
    progress.aptitudeBookmarks.push(q._id);
  }
  await progress.save();
  return { bookmarked: !exists, questionId };
}

export async function listAptitudeResults(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const [items, total, completedAll] = await Promise.all([
    QuizResult.find({ userId, status: 'completed' })
      .select('-questionOptionOrders')
      .sort({ completedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    QuizResult.countDocuments({ userId, status: 'completed' }),
    QuizResult.find({ userId, status: 'completed' })
      .select('topicBreakdown accuracy score totalQuestions completedAt category')
      .sort({ completedAt: 1 })
      .lean()
  ]);

  const aggregateTopics = {};
  for (const res of completedAll) {
    for (const [topic, stats] of Object.entries(res.topicBreakdown || {})) {
      if (!aggregateTopics[topic]) aggregateTopics[topic] = { correct: 0, total: 0, accuracy: 0 };
      aggregateTopics[topic].correct += stats.correct || 0;
      aggregateTopics[topic].total += stats.total || 0;
    }
  }

  const weakTopics = [];
  const strongTopics = [];
  for (const [topic, t] of Object.entries(aggregateTopics)) {
    t.accuracy = Math.round((t.correct / Math.max(1, t.total)) * 100);
    if (t.accuracy < 60) weakTopics.push({ topic, ...t });
    else if (t.accuracy >= 75) strongTopics.push({ topic, ...t });
  }

  weakTopics.sort((a, b) => a.accuracy - b.accuracy);
  strongTopics.sort((a, b) => b.accuracy - a.accuracy);

  const improvementOverTime = completedAll.slice(-15).map((r) => ({
    date: new Date(r.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    accuracy: r.accuracy,
    category: r.category
  }));

  const recommendedNextTopics =
    weakTopics.length > 0
      ? weakTopics.slice(0, 3).map((w) => w.topic)
      : ['Percentages', 'Time and Work', 'Output Prediction'];

  return {
    items,
    topicPerformance: aggregateTopics,
    weakTopics,
    strongTopics,
    recommendedNextTopics,
    improvementOverTime,
    meta: buildPaginationMeta({ page, limit, total })
  };
}
