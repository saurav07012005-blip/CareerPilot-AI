import { useEffect, useRef, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  XCircle
} from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, ConfirmDialog, EmptyState, SkeletonCard, StatusBanner } from '../components/UI.jsx';

export function AptitudePage() {
  const [meta, setMeta] = useState(null);
  const [availableCount, setAvailableCount] = useState(0);
  const [config, setConfig] = useState({
    category: 'quantitative',
    topic: '',
    difficulty: 'mixed',
    questionCount: 10,
    durationMinutes: 15,
    negativeMarkingEnabled: false
  });

  // Live Quiz State
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedIds, setMarkedIds] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  // Result & History
  const [review, setReview] = useState(null);
  const [analytics, setAnalytics] = useState({
    items: [],
    topicPerformance: {},
    weakTopics: [],
    strongTopics: [],
    recommendedNextTopics: [],
    improvementOverTime: []
  });

  const [loadingMeta, setLoadingMeta] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const autoSubmittedRef = useRef(false);

  const loadMetaAndHistory = async () => {
    try {
      const [mRes, rRes] = await Promise.all([api.get('/aptitude/meta'), api.get('/aptitude/results?limit=20')]);
      setMeta(mRes.data);
      setAnalytics({
        items: rRes.data.items || [],
        topicPerformance: rRes.data.topicPerformance || {},
        weakTopics: rRes.data.weakTopics || [],
        strongTopics: rRes.data.strongTopics || [],
        recommendedNextTopics: rRes.data.recommendedNextTopics || [],
        improvementOverTime: rRes.data.improvementOverTime || []
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMeta(false);
    }
  };

  useEffect(() => {
    loadMetaAndHistory();
  }, []);

  // Dynamically fetch exact available count for selected filters
  useEffect(() => {
    const qs = new URLSearchParams();
    if (config.category) qs.set('category', config.category);
    if (config.topic) qs.set('topic', config.topic);
    if (config.difficulty) qs.set('difficulty', config.difficulty);
    api
      .get(`/aptitude/available-count?${qs.toString()}`)
      .then((res) => setAvailableCount(res.data.availableCount || 0))
      .catch(() => {});
  }, [config.category, config.topic, config.difficulty]);

  // Countdown timer + Automatic Submission when timer hits 0
  useEffect(() => {
    if (!quiz || review) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            handleSubmitQuiz(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [quiz, review]);

  const handleStartQuiz = async (e) => {
    e.preventDefault();
    setError('');
    if (config.questionCount > availableCount) {
      setError(`Only ${availableCount} questions are available for these filters. Select ${availableCount} or fewer.`);
      return;
    }
    setReview(null);
    setLoading(true);
    autoSubmittedRef.current = false;
    try {
      const res = await api.post('/aptitude/quizzes', {
        category: config.category,
        topic: config.topic,
        difficulty: config.difficulty,
        questionCount: config.questionCount,
        timeLimitSeconds: config.durationMinutes * 60,
        negativeMarkingEnabled: config.negativeMarkingEnabled
      });
      setQuiz(res.data.quiz);
      setQuestions(res.data.questions || []);
      setAnswers({});
      setMarkedIds([]);
      setQIndex(0);
      setSecondsLeft(res.data.quiz.timeLimitSeconds || config.durationMinutes * 60);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const syncProgress = (nextAnswers, nextMarked) => {
    if (!quiz || review) return;
    api
      .patch(`/aptitude/quizzes/${quiz._id}/progress`, {
        draftResponses: nextAnswers,
        markedForReviewIds: nextMarked,
        durationSeconds: Math.max(0, (quiz.timeLimitSeconds || 600) - secondsLeft)
      })
      .catch(() => {});
  };

  const handleSelectOption = (qId, optIdx) => {
    const next = { ...answers, [qId]: optIdx };
    setAnswers(next);
    syncProgress(next, markedIds);
  };

  const handleToggleMark = (qId) => {
    const next = markedIds.includes(qId) ? markedIds.filter((x) => x !== qId) : [...markedIds, qId];
    setMarkedIds(next);
    syncProgress(answers, next);
  };

  const handleSubmitQuiz = async (isAuto = false) => {
    if (!quiz) return;
    setLoading(true);
    setConfirmSubmit(false);
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q._id,
          selectedOption: answers[q._id] !== undefined ? answers[q._id] : null
        })),
        durationSeconds: Math.max(0, (quiz.timeLimitSeconds || 600) - secondsLeft),
        autoSubmitted: isAuto
      };
      const res = await api.post(`/aptitude/quizzes/${quiz._id}/submit`, payload);
      setReview(res.data);
      await loadMetaAndHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRetryIncorrect = async (pastQuizId) => {
    setError('');
    setLoading(true);
    autoSubmittedRef.current = false;
    try {
      const res = await api.post(`/aptitude/quizzes/${pastQuizId}/retry-incorrect`, {});
      setReview(null);
      setQuiz(res.data.quiz);
      setQuestions(res.data.questions || []);
      setAnswers({});
      setMarkedIds([]);
      setQIndex(0);
      setSecondsLeft(res.data.quiz.timeLimitSeconds || 300);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBookmarkQuestion = async (qId) => {
    try {
      const res = await api.post(`/aptitude/questions/${qId}/bookmark`, {});
      if (review) {
        setReview((prev) => ({
          ...prev,
          detailedReview: prev.detailedReview.map((d) =>
            d.questionId === qId ? { ...d, isBookmarked: res.data.bookmarked } : d
          )
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const topicsForCategory = (meta?.topics || []).filter(
    (t) => config.category === 'mixed' || t.category === config.category
  );

  if (loadingMeta) return <SkeletonCard lines={6} />;

  const currentQ = questions[qIndex];
  const answeredCount = Object.keys(answers).filter((k) => answers[k] !== null && answers[k] !== undefined).length;
  const unansweredCount = questions.length - answeredCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Aptitude & Technical Assessment Center</h1>
          <p className="text-sm text-slate-400">
            {meta?.totalActive || 0} original, validated questions across Quantitative, Logical Reasoning, Verbal, Data Interpretation & Technical Aptitude.
          </p>
        </div>
        <Badge tone="amber">Original Practice Content</Badge>
      </div>

      {error && <StatusBanner type="error" message={error} />}

      {/* Custom Test Builder */}
      {(!quiz || review) && (
        <div className="space-y-5">
          <div className="cp-card p-5 space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-indigo-400">
              1. Select Aptitude Section
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              <button
                type="button"
                onClick={() => setConfig({ ...config, category: 'mixed', topic: '' })}
                className={`rounded-xl border p-3 text-left transition ${
                  config.category === 'mixed' ? 'border-indigo-500 bg-indigo-500/15' : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <p className="text-xs font-semibold text-white">All Sections</p>
                <p className="text-[11px] text-slate-400">{meta?.totalActive || 0} Qs</p>
              </button>
              {(meta?.categories || []).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConfig({ ...config, category: c.id, topic: '' })}
                  className={`rounded-xl border p-3 text-left transition ${
                    config.category === c.id ? 'border-indigo-500 bg-indigo-500/15' : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <p className="text-xs font-semibold text-white">{c.label}</p>
                  <p className="text-[11px] text-slate-400">{c.count} Qs</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleStartQuiz} className="cp-card p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-indigo-400">
                2. Custom Timed Test Configuration
              </h2>
              <Badge tone={availableCount > 0 ? 'emerald' : 'rose'}>
                {availableCount} Unique Questions Available
              </Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Topic</label>
                <select className="cp-input" value={config.topic} onChange={(e) => setConfig({ ...config, topic: e.target.value })}>
                  <option value="">All Topics in Section</option>
                  {topicsForCategory.map((t) => (
                    <option key={`${t.category}-${t.topic}`} value={t.topic}>
                      {t.topic} ({t.total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Difficulty</label>
                <select className="cp-input" value={config.difficulty} onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}>
                  <option value="mixed">Mixed (All Levels)</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Questions (Max {availableCount})</label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, availableCount)}
                  className="cp-input"
                  value={config.questionCount}
                  onChange={(e) => setConfig({ ...config, questionCount: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Duration (Minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  className="cp-input"
                  value={config.durationMinutes}
                  onChange={(e) => setConfig({ ...config, durationMinutes: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.negativeMarkingEnabled}
                  onChange={(e) => setConfig({ ...config, negativeMarkingEnabled: e.target.checked })}
                />
                Enable Negative Marking (-0.25 marks per incorrect answer)
              </label>
              <button type="submit" disabled={loading || availableCount === 0} className="cp-btn-primary">
                {loading ? 'Preparing Unique Test...' : 'Start Timed Assessment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Live Single-Question Assessment Runner */}
      {quiz && !review && currentQ && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8 cp-card p-6 space-y-5 border-indigo-500/30">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="indigo">Question {qIndex + 1} of {questions.length}</Badge>
                <Badge tone="blue">{currentQ.topic}</Badge>
                <Badge tone="slate">{currentQ.difficulty}</Badge>
              </div>
              <span className={`flex items-center gap-1.5 font-mono text-sm ${secondsLeft < 60 ? 'text-rose-400 animate-pulse' : 'text-amber-300'}`}>
                <Clock className="h-4 w-4" />
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </span>
            </div>

            <p className="text-sm sm:text-base font-medium text-white whitespace-pre-line leading-relaxed">
              {currentQ.question}
            </p>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, optIdx) => (
                <label
                  key={optIdx}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm cursor-pointer transition ${
                    answers[currentQ._id] === optIdx
                      ? 'border-indigo-500 bg-indigo-500/15 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${currentQ._id}`}
                    checked={answers[currentQ._id] === optIdx}
                    onChange={() => handleSelectOption(currentQ._id, optIdx)}
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <div className="flex gap-2">
                <button type="button" onClick={() => setQIndex(Math.max(0, qIndex - 1))} disabled={qIndex === 0} className="cp-btn-secondary text-xs py-2">
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </button>
                <button type="button" onClick={() => setQIndex(Math.min(questions.length - 1, qIndex + 1))} disabled={qIndex === questions.length - 1} className="cp-btn-secondary text-xs py-2">
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleToggleMark(currentQ._id)} className={`cp-btn-secondary text-xs py-2 ${markedIds.includes(currentQ._id) ? 'border-amber-400 text-amber-300' : ''}`}>
                  <Flag className="h-3.5 w-3.5" /> {markedIds.includes(currentQ._id) ? 'Marked' : 'Mark for Review'}
                </button>
              </div>
              <button type="button" onClick={() => setConfirmSubmit(true)} className="cp-btn-primary text-xs">
                Submit Test
              </button>
            </div>
          </div>

          {/* Question Navigator & Counters */}
          <div className="lg:col-span-4 cp-card p-5 space-y-4">
            <h3 className="font-display text-sm font-bold text-white">Assessment Navigator</h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2">
                <p className="font-bold text-emerald-300">{answeredCount}</p>
                <p className="text-[11px] text-slate-400">Answered</p>
              </div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2">
                <p className="font-bold text-slate-200">{unansweredCount}</p>
                <p className="text-[11px] text-slate-400">Unanswered</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2">
                <p className="font-bold text-amber-300">{markedIds.length}</p>
                <p className="text-[11px] text-slate-400">Review</p>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAns = answers[q._id] !== undefined && answers[q._id] !== null;
                const isMark = markedIds.includes(q._id);
                return (
                  <button
                    key={q._id}
                    type="button"
                    onClick={() => setQIndex(idx)}
                    className={`h-9 rounded-lg font-mono text-xs font-semibold border transition ${
                      idx === qIndex ? 'ring-2 ring-indigo-400 ' : ''
                    }${
                      isMark
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : isAns
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-800 bg-slate-950 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Detailed Result & Question-by-Question Analysis */}
      {review && (
        <div className="cp-card p-6 space-y-5 border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge tone="emerald">Assessment Graded</Badge>
                {review.result.autoSubmitted && <Badge tone="amber">Auto-Submitted on Timer Expiry</Badge>}
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Marks: {review.result.totalMarks} / {review.result.maxMarks} ({review.result.accuracy}% Accuracy)
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Attempted: {review.result.attemptedCount} • Correct: {review.result.correctCount} • Incorrect: {review.result.incorrectCount} • Unattempted: {review.result.unattemptedCount} • Time: {review.result.durationSeconds}s
              </p>
            </div>
            {review.result.incorrectCount + review.result.unattemptedCount > 0 && (
              <button type="button" onClick={() => handleRetryIncorrect(review.result._id)} className="cp-btn-primary text-xs">
                <RotateCcw className="h-3.5 w-3.5" /> Retry Incorrect Questions
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-indigo-400">Topic Breakdown</p>
              {Object.entries(review.result.topicBreakdown || {}).map(([t, s]) => (
                <div key={t} className="flex justify-between text-xs text-slate-300">
                  <span>{t}</span>
                  <span className="font-mono">{s.correct}/{s.total} ({s.accuracy}%)</span>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-blue-400">Difficulty Breakdown</p>
              {Object.entries(review.result.difficultyBreakdown || {}).map(([d, s]) => (
                <div key={d} className="flex justify-between text-xs text-slate-300 capitalize">
                  <span>{d}</span>
                  <span className="font-mono">{s.correct}/{s.total} ({s.accuracy}%)</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {review.detailedReview.map((item, idx) => (
              <div key={item.questionId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-400">Q{idx + 1} • {item.topic} ({item.difficulty})</span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => handleBookmarkQuestion(item.questionId)} className={item.isBookmarked ? 'text-amber-400' : 'text-slate-500'}>
                      <Bookmark className="h-4 w-4 fill-current" />
                    </button>
                    {item.status === 'correct' ? (
                      <span className="flex items-center gap-1 text-xs text-emerald-400"><CheckCircle2 className="h-4 w-4" /> Correct</span>
                    ) : item.status === 'incorrect' ? (
                      <span className="flex items-center gap-1 text-xs text-rose-400"><XCircle className="h-4 w-4" /> Incorrect</span>
                    ) : (
                      <Badge tone="slate">Unattempted</Badge>
                    )}
                  </div>
                </div>
                <p className="text-sm text-white whitespace-pre-line">{item.question}</p>
                <p className="text-xs text-slate-300">
                  Your Answer: <strong className={item.isCorrect ? 'text-emerald-300' : 'text-rose-300'}>
                    {item.selectedOption !== null ? item.options[item.selectedOption] : 'Not attempted'}
                  </strong> | Verified Answer: <strong className="text-emerald-300">{item.options[item.correctOption]}</strong>
                </p>
                <p className="text-xs text-indigo-300">Explanation: {item.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics & History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cp-card p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-white">Performance & Topic Insights</h2>
          {analytics.improvementOverTime.length === 0 ? (
            <p className="text-xs text-slate-400">Complete assessments to see accuracy progression, weak topics, and recommended drills.</p>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.improvementOverTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem' }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3.5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div>
              <p className="font-semibold text-rose-300 mb-1">Weak Topics (&lt; 60%)</p>
              {analytics.weakTopics.length ? analytics.weakTopics.slice(0, 4).map((w) => (
                <p key={w.topic} className="text-slate-300">{w.topic}: {w.accuracy}%</p>
              )) : <p className="text-slate-500">None flagged yet</p>}
            </div>
            <div>
              <p className="font-semibold text-emerald-300 mb-1">Recommended Next Topics</p>
              <div className="flex flex-wrap gap-1.5">
                {analytics.recommendedNextTopics.map((t) => <Badge key={t} tone="indigo">{t}</Badge>)}
              </div>
            </div>
          </div>
        </div>

        <div className="cp-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Assessment History</h2>
          {analytics.items.length === 0 ? (
            <EmptyState icon={BrainCircuit} title="No assessments completed yet" description="Configure and start a timed test above." />
          ) : (
            <div className="divide-y divide-slate-800 max-h-72 overflow-y-auto">
              {analytics.items.map((h) => (
                <div key={h._id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                  <div>
                    <p className="font-medium text-white uppercase">{h.category} • {h.topic}</p>
                    <p className="text-slate-400">{h.difficulty} • {h.durationSeconds}s • {new Date(h.completedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={h.accuracy >= 70 ? 'emerald' : 'amber'}>{h.score}/{h.totalQuestions} ({h.accuracy}%)</Badge>
                    {h.incorrectCount + h.unattemptedCount > 0 && (
                      <button type="button" onClick={() => handleRetryIncorrect(h._id)} className="text-indigo-400 hover:underline">Retry</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmSubmit}
        title="Submit Aptitude Assessment?"
        description={`You have answered ${answeredCount} of ${questions.length} questions (${unansweredCount} unanswered). Once submitted, answers are graded and explanations unlocked.`}
        confirmLabel="Submit & Grade"
        loading={loading}
        onCancel={() => setConfirmSubmit(false)}
        onConfirm={() => handleSubmitQuiz(false)}
      />
    </div>
  );
}
