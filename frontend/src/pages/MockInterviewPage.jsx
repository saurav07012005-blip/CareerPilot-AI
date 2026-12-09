import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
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
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  Pause,
  Play,
  SkipForward,
  Volume2
} from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, ConfirmDialog, EmptyState, SkeletonCard, StatusBanner } from '../components/UI.jsx';

export function MockInterviewPage() {
  const { id } = useParams();
  const [meta, setMeta] = useState(null);
  const [config, setConfig] = useState({
    role: 'Software Engineer',
    category: 'all',
    companyCategory: 'product',
    companyTag: '',
    interviewType: 'technical',
    difficulty: 'medium',
    questionCount: 5,
    durationMinutes: 15,
    timePerQuestionSeconds: 180
  });
  const [sessions, setSessions] = useState([]);
  const [active, setActive] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [drafts, setDrafts] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmFinish, setConfirmFinish] = useState(false);

  const [loadingMeta, setLoadingMeta] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [error, setError] = useState('');

  const speechSupported =
    typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const loadData = async () => {
    try {
      const [metaRes, histRes] = await Promise.all([api.get('/interviews/meta'), api.get('/interviews?limit=25')]);
      setMeta(metaRes.data);
      setSessions(histRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMeta(false);
    }
  };

  useEffect(() => {
    loadData();
    if (id) {
      api
        .get(`/interviews/${id}`)
        .then((res) => {
          const iv = res.data.interview;
          setActive(iv);
          setQIndex(iv.currentQuestionIndex || 0);
          setDrafts(iv.draftAnswers || {});
        })
        .catch((err) => setError(err.message));
    }
  }, [id]);

  // Overall countdown timer
  useEffect(() => {
    if (!active || active.status !== 'in_progress') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [active]);

  // Auto-save drafts every 10 seconds during active interview
  useEffect(() => {
    if (!active || active.status !== 'in_progress') return;
    const autoTimer = setInterval(() => {
      api
        .patch(`/interviews/${active._id}/draft`, {
          draftAnswers: drafts,
          currentQuestionIndex: qIndex,
          elapsedSeconds
        })
        .then(() => setSaveNote(`Auto-saved ${new Date().toLocaleTimeString()}`))
        .catch(() => {});
    }, 10000);
    return () => clearInterval(autoTimer);
  }, [active, drafts, qIndex, elapsedSeconds]);

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/interviews', config);
      const iv = res.data.interview;
      setActive(iv);
      setQIndex(0);
      setDrafts({});
      setElapsedSeconds(0);
      setSecondsLeft((iv.configuration?.durationMinutes || config.durationMinutes) * 60);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = active?.questions?.[qIndex];
  const currentAnswer = currentQuestion ? drafts[currentQuestion.questionId] || '' : '';

  const setCurrentAnswer = (val) => {
    if (!currentQuestion) return;
    setDrafts((prev) => ({ ...prev, [currentQuestion.questionId]: val }));
  };

  const handleSubmitCurrent = async (skipped = false) => {
    if (!active || !currentQuestion) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.post(`/interviews/${active._id}/answer`, {
        questionId: currentQuestion.questionId,
        answerText: skipped ? '' : currentAnswer,
        skipped,
        timeSpentSeconds: 30
      });
      const updated = res.data.interview;
      setActive(updated);
      if (qIndex + 1 < updated.questions.length) {
        setQIndex(qIndex + 1);
      } else {
        const comp = await api.post(`/interviews/${active._id}/complete`, {});
        setActive(comp.data.interview);
        await loadData();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = async (nextIdx) => {
    if (!active || nextIdx < 0 || nextIdx >= active.questions.length) return;
    setQIndex(nextIdx);
    api
      .patch(`/interviews/${active._id}/draft`, {
        draftAnswers: drafts,
        currentQuestionIndex: nextIdx,
        elapsedSeconds
      })
      .catch(() => {});
  };

  const handleCompleteNow = async () => {
    if (!active) return;
    setLoading(true);
    try {
      await api.patch(`/interviews/${active._id}/draft`, {
        draftAnswers: drafts,
        currentQuestionIndex: qIndex,
        elapsedSeconds
      });
      const comp = await api.post(`/interviews/${active._id}/complete`, {});
      setActive(comp.data.interview);
      setConfirmFinish(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePause = async () => {
    if (!active) return;
    const action = active.status === 'paused' ? 'resume' : 'pause';
    try {
      const res = await api.patch(`/interviews/${active._id}/state`, { action });
      setActive(res.data.interview);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSpeakQuestion = () => {
    if (!ttsSupported || !currentQuestion) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(currentQuestion.prompt));
  };

  const handleToggleMic = () => {
    if (!speechSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join(' ');
      setCurrentAnswer(currentAnswer ? `${currentAnswer} ${transcript}` : transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const completedHistory = sessions.filter((s) => s.status === 'completed');
  const chartData = [...completedHistory]
    .reverse()
    .map((s) => ({
      date: new Date(s.completedAt || s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: s.totalScore
    }));

  if (loadingMeta) return <SkeletonCard lines={6} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">AI Mock Interview Studio</h1>
          <p className="text-sm text-slate-400">
            {meta?.totalActive || 0} curated questions across HR, CS fundamentals, DSA, SQL, OS, Networks, Web Dev, Project Defense & 10 Company Tracks.
          </p>
        </div>
        {active && active.status !== 'completed' && (
          <button type="button" onClick={() => setConfirmFinish(true)} className="cp-btn-danger text-xs">
            Finish & Score Interview
          </button>
        )}
      </div>

      {error && <StatusBanner type="error" message={error} />}

      {/* Configuration & Category Selection */}
      {(!active || active.status === 'completed') && (
        <div className="space-y-5">
          {/* Category Picker Grid */}
          <div className="cp-card p-5 space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-indigo-400">
              1. Choose Interview Category
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              <button
                type="button"
                onClick={() => setConfig({ ...config, category: 'all', companyTag: '' })}
                className={`rounded-xl border p-3 text-left transition ${
                  config.category === 'all' ? 'border-indigo-500 bg-indigo-500/15' : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <p className="text-xs font-semibold text-white">All Categories (Mixed)</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{meta?.totalActive || 0} questions</p>
              </button>
              {(meta?.categories || []).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      category: cat.id,
                      interviewType:
                        cat.id === 'hr'
                          ? 'hr'
                          : cat.id === 'project_based'
                          ? 'project_based'
                          : cat.id === 'company_specific'
                          ? 'company_specific'
                          : 'technical',
                      companyTag: cat.id === 'company_specific' ? config.companyTag || 'TCS' : ''
                    })
                  }
                  className={`rounded-xl border p-3 text-left transition ${
                    config.category === cat.id ? 'border-indigo-500 bg-indigo-500/15' : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-semibold text-white">{cat.label}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{cat.count} questions</p>
                </button>
              ))}
            </div>

            {config.category === 'company_specific' && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-medium text-amber-300">
                    Company-Oriented Pattern Tracks (practice based on publicly reported patterns; not guaranteed exam questions)
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(meta?.companies || []).map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setConfig({ ...config, companyTag: c.name })}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        config.companyTag === c.name
                          ? 'border-indigo-400 bg-indigo-500/20 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-300'
                      }`}
                    >
                      {c.name} ({c.count})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleStart} className="cp-card p-6 space-y-4">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-indigo-400">
              2. Configure Session Parameters
            </h2>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Role</label>
                <input className="cp-input" required value={config.role} onChange={(e) => setConfig({ ...config, role: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Interview Type</label>
                <select className="cp-input" value={config.interviewType} onChange={(e) => setConfig({ ...config, interviewType: e.target.value })}>
                  <option value="technical">Technical</option>
                  <option value="hr">HR / Behavioral</option>
                  <option value="mixed">Mixed</option>
                  <option value="project_based">Project-Based (Resume Grounded)</option>
                  <option value="company_specific">Company-Specific Pattern</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Difficulty</label>
                <select className="cp-input" value={config.difficulty} onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}>
                  <option value="easy">Easy (Foundations)</option>
                  <option value="medium">Medium (Applied & Trade-offs)</option>
                  <option value="hard">Hard (Architecture & Deep Dive)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Questions (1–25)</label>
                <input type="number" min={1} max={25} className="cp-input" value={config.questionCount} onChange={(e) => setConfig({ ...config, questionCount: Number(e.target.value) })} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Duration (Minutes)</label>
                <input type="number" min={3} max={90} className="cp-input" value={config.durationMinutes} onChange={(e) => setConfig({ ...config, durationMinutes: Number(e.target.value) })} />
              </div>
            </div>
            <button type="submit" disabled={loading} className="cp-btn-primary">
              {loading ? 'Selecting Unique Questions...' : 'Start Mock Interview'}
            </button>
          </form>
        </div>
      )}

      {/* Live Interview Runner */}
      {active && active.status !== 'completed' && currentQuestion && (
        <div className="cp-card p-6 space-y-5 border-indigo-500/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="indigo">Question {qIndex + 1} of {active.questions.length}</Badge>
              <Badge tone="blue">{currentQuestion.topic}</Badge>
              <Badge tone="slate">{currentQuestion.difficulty}</Badge>
              {currentQuestion.companyTag && <Badge tone="amber">{currentQuestion.companyTag} Pattern</Badge>}
            </div>
            <div className="flex items-center gap-3">
              {saveNote && <span className="text-[11px] text-emerald-400">{saveNote}</span>}
              <span className="flex items-center gap-1.5 font-mono text-sm text-amber-300">
                <Clock className="h-4 w-4" />
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </span>
              <button type="button" onClick={handleTogglePause} className="cp-btn-secondary py-1.5 px-3 text-xs">
                {active.status === 'paused' ? <><Play className="h-3.5 w-3.5" /> Resume</> : <><Pause className="h-3.5 w-3.5" /> Pause</>}
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all"
              style={{ width: `${Math.round(((qIndex + 1) / active.questions.length) * 100)}%` }}
            />
          </div>

          <div className="flex items-start justify-between gap-3">
            <p className="text-base font-medium text-white leading-relaxed">{currentQuestion.prompt}</p>
            {ttsSupported && (
              <button type="button" onClick={handleSpeakQuestion} className="cp-btn-secondary py-1.5 px-2.5 text-xs shrink-0" title="Read question aloud">
                <Volume2 className="h-4 w-4" />
              </button>
            )}
          </div>

          <textarea
            rows={7}
            disabled={active.status === 'paused'}
            className="cp-input"
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="Write a structured answer covering core concepts, trade-offs, and a concrete example..."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => handleNavigate(qIndex - 1)} disabled={qIndex === 0} className="cp-btn-secondary text-xs py-2">
                <ArrowLeft className="h-3.5 w-3.5" /> Previous
              </button>
              <button type="button" onClick={() => handleNavigate(qIndex + 1)} disabled={qIndex >= active.questions.length - 1} className="cp-btn-secondary text-xs py-2">
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {speechSupported && (
                <button type="button" onClick={handleToggleMic} className="cp-btn-secondary text-xs py-2">
                  {listening ? <><MicOff className="h-4 w-4 text-rose-400" /> Stop Mic</> : <><Mic className="h-4 w-4 text-indigo-400" /> Voice Input</>}
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => handleSubmitCurrent(true)} disabled={loading} className="cp-btn-secondary text-xs">
                <SkipForward className="h-4 w-4" /> Skip
              </button>
              <button type="button" onClick={() => handleSubmitCurrent(false)} disabled={loading || active.status === 'paused'} className="cp-btn-primary text-xs">
                <CheckCircle2 className="h-4 w-4" /> {loading ? 'Evaluating...' : qIndex === active.questions.length - 1 ? 'Submit & Finish' : 'Save & Next'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completed Report */}
      {active && active.status === 'completed' && (
        <div className="cp-card p-6 space-y-5 border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="emerald">Interview Completed</Badge>
                <Badge tone={active.evaluationSummary?.evaluationMode === 'gemini_ai' ? 'indigo' : 'amber'}>
                  {active.evaluationSummary?.evaluationMode === 'gemini_ai'
                    ? 'Evaluated by Gemini AI'
                    : 'Deterministic Rubric Fallback (Gemini Unconfigured)'}
                </Badge>
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
                Overall Score: {active.totalScore} / 100
              </h2>
              <p className="text-sm text-slate-300 mt-1">{active.evaluationSummary?.overallFeedback}</p>
            </div>
            <div className="text-right text-xs space-y-1">
              <p className="text-slate-400">Suggested Next Difficulty</p>
              <Badge tone="blue">{active.evaluationSummary?.recommendedNextDifficulty || 'medium'}</Badge>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-emerald-400">Strong Areas</p>
              <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                {(active.evaluationSummary?.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-amber-400">Areas to Improve</p>
              <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                {(active.evaluationSummary?.improvementAreas || []).length
                  ? active.evaluationSummary.improvementAreas.map((s, i) => <li key={i}>{s}</li>)
                  : <li>No major weak areas flagged!</li>}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-indigo-400">Revision Topics</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(active.evaluationSummary?.topicsToRevise || []).length
                  ? active.evaluationSummary.topicsToRevise.map((t) => <Badge key={t} tone="indigo">{t}</Badge>)
                  : <span className="text-xs text-slate-400">All covered well</span>}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-white">Question-by-Question Evaluation</h3>
            {active.answers.map((ans, idx) => {
              const q = active.questions.find((x) => x.questionId === ans.questionId);
              return (
                <div key={ans.questionId} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-white">Q{idx + 1}: {q?.topic} ({q?.difficulty})</span>
                    <Badge tone={ans.evaluation?.score >= 70 ? 'emerald' : 'amber'}>{ans.evaluation?.score || 0}/100</Badge>
                  </div>
                  <p className="text-xs text-slate-300">{q?.prompt}</p>
                  <p className="text-xs text-slate-200 bg-slate-900 p-2.5 rounded-lg">{ans.answerText || '(No answer submitted)'}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] text-slate-400">
                    <span>Tech Accuracy: <strong className="text-white">{ans.evaluation?.technicalAccuracy}/10</strong></span>
                    <span>Clarity: <strong className="text-white">{ans.evaluation?.clarity}/10</strong></span>
                    <span>Relevance: <strong className="text-white">{ans.evaluation?.relevance}/10</strong></span>
                    <span>Completeness: <strong className="text-white">{ans.evaluation?.completeness}/10</strong></span>
                    <span>Problem Solving: <strong className="text-white">{ans.evaluation?.problemSolving}/10</strong></span>
                  </div>
                  <p className="text-xs text-indigo-300">{ans.evaluation?.feedback}</p>
                  {ans.evaluation?.missingPoints?.length > 0 && (
                    <p className="text-xs text-amber-300">
                      Missing Key Points: {ans.evaluation.missingPoints.join(' • ')}
                    </p>
                  )}
                  {ans.evaluation?.suggestedAnswer && (
                    <p className="text-xs text-emerald-300/90">
                      Suggested Answer Focus: {ans.evaluation.suggestedAnswer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Performance Chart + History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cp-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Interview Performance Trend</h2>
          {chartData.length === 0 ? (
            <EmptyState icon={Mic} title="No completed interviews yet" description="Complete a session above to plot your real score progression." />
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem' }} />
                  <Line type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="cp-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Saved Interview History</h2>
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-400">Your mock interview sessions will appear here.</p>
          ) : (
            <div className="divide-y divide-slate-800 max-h-64 overflow-y-auto">
              {sessions.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => {
                    setActive(s);
                    setQIndex(s.currentQuestionIndex || 0);
                    setDrafts(s.draftAnswers || {});
                  }}
                  className="w-full text-left py-2.5 px-2 rounded-lg hover:bg-slate-900/60 flex items-center justify-between transition"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {s.configuration?.role} • {s.configuration?.category || s.configuration?.interviewType}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {s.configuration?.difficulty} • {s.questions?.length} Qs • {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge tone={s.status === 'completed' ? 'emerald' : 'amber'}>
                    {s.status === 'completed' ? `${s.totalScore}/100` : s.status}
                  </Badge>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmFinish}
        title="Finish Mock Interview Now?"
        description="Your drafted and submitted answers will be scored and saved to your interview history."
        confirmLabel="Finish & Evaluate"
        loading={loading}
        onCancel={() => setConfirmFinish(false)}
        onConfirm={handleCompleteNow}
      />
    </div>
  );
}
