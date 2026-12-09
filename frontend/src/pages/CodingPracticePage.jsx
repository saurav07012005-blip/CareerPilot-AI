import { useEffect, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import {
  Bookmark,
  CheckCircle2,
  Flame,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Save,
  Send,
  Shuffle,
  Sparkles,
  Tag,
  Terminal
} from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, SkeletonCard, StatusBanner } from '../components/UI.jsx';

const LANG_EXTENSIONS = {
  javascript: javascript(),
  python: python(),
  cpp: cpp(),
  java: java()
};

export function CodingPracticePage() {
  const [viewTab, setViewTab] = useState('problems'); // problems | roadmap | submissions
  const [meta, setMeta] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [stats, setStats] = useState({ solvedCount: 0, totalQuestions: 0, streakDays: 0, bookmarkedCount: 0 });
  const [providerStatus, setProviderStatus] = useState({ configured: false });

  const [selected, setSelected] = useState(null);
  const [leftTab, setLeftTab] = useState('description'); // description | hints | editorial | notes | submissions
  const [submissions, setSubmissions] = useState([]);
  const [allSubmissions, setAllSubmissions] = useState([]);

  // Filters
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [diffFilter, setDiffFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [sortMode, setSortMode] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyRevision, setOnlyRevision] = useState(false);
  const [page, setPage] = useState(1);

  // Workspace
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [noteText, setNoteText] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [execOutput, setExecOutput] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadMeta = async () => {
    try {
      const res = await api.get('/coding/meta');
      setMeta(res.data);
    } catch {
      // ignore
    }
  };

  const loadQuestions = async (pageOverride) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      qs.set('page', String(pageOverride || page));
      qs.set('limit', '20');
      if (search) qs.set('search', search);
      if (topicFilter) qs.set('topic', topicFilter);
      if (diffFilter) qs.set('difficulty', diffFilter);
      if (companyFilter) qs.set('company', companyFilter);
      if (sortMode) qs.set('sort', sortMode);
      if (onlyBookmarked) qs.set('onlyBookmarked', 'true');
      if (onlyRevision) qs.set('onlyRevision', 'true');

      const res = await api.get(`/coding/questions?${qs.toString()}`);
      const items = res.data.items || [];
      setQuestions(items);
      setStats(res.data.stats || {});
      setProviderStatus(res.data.providerStatus || { configured: false });
      setPagination(res.meta || { page: 1, totalPages: 1, total: items.length });
      if (items.length > 0 && !selected) {
        selectQuestion(items[0]._id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectQuestion = async (id) => {
    try {
      const res = await api.get(`/coding/questions/${id}`);
      const q = res.data.question;
      setSelected(q);
      setSubmissions(res.data.recentSubmissions || []);
      setCode(q.starterCode?.[language] || '// Write your solution here\n');
      setNoteText(q.personalNote || '');
      setExecOutput(null);
      setLeftTab('description');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    loadQuestions(1);
    setPage(1);
  }, [topicFilter, diffFilter, companyFilter, sortMode, onlyBookmarked, onlyRevision]);

  useEffect(() => {
    if (selected) {
      setCode(selected.starterCode?.[language] || '// Write your solution here\n');
    }
  }, [language]);

  const handleRandom = async () => {
    try {
      const qs = new URLSearchParams();
      if (topicFilter) qs.set('topic', topicFilter);
      if (diffFilter) qs.set('difficulty', diffFilter);
      const res = await api.get(`/coding/random?${qs.toString()}`);
      const q = res.data.question;
      setSelected(q);
      setSubmissions(res.data.recentSubmissions || []);
      setCode(q.starterCode?.[language] || '// Write your solution here\n');
      setNoteText(q.personalNote || '');
      setViewTab('problems');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBookmark = async (id) => {
    try {
      const res = await api.post(`/coding/questions/${id}/bookmark`, {});
      setQuestions((prev) => prev.map((q) => (q._id === id ? { ...q, isBookmarked: res.data.bookmarked } : q)));
      if (selected?._id === id) setSelected((prev) => ({ ...prev, isBookmarked: res.data.bookmarked }));
      loadMeta();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRevisionToggle = async (id) => {
    try {
      const res = await api.post(`/coding/questions/${id}/revision`, {});
      setQuestions((prev) => prev.map((q) => (q._id === id ? { ...q, isRevisionMarked: res.data.revisionMarked } : q)));
      if (selected?._id === id) setSelected((prev) => ({ ...prev, isRevisionMarked: res.data.revisionMarked }));
      loadMeta();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    setMsg('');
    try {
      await api.patch(`/coding/questions/${selected._id}/notes`, { note: noteText });
      setMsg('Personal notes saved.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExecute = async (mode) => {
    if (!selected) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/coding/submissions', {
        questionId: selected._id,
        language,
        sourceCode: code,
        mode
      });
      setExecOutput(res.data);
      if (res.data.submission) {
        setSubmissions((prev) => [res.data.submission, ...prev]);
        loadQuestions(page);
        loadMeta();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openSubmissionsTab = async () => {
    setViewTab('submissions');
    try {
      const res = await api.get('/coding/submissions?limit=30');
      setAllSubmissions(res.data || []);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Progress Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">DSA & Coding Practice Workspace</h1>
          <p className="text-sm text-slate-400">
            {meta?.totalQuestions || stats.totalQuestions || 0} original DSA & SQL problems across 21 topics • C++, Java, Python, JavaScript.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="emerald"><CheckCircle2 className="h-3.5 w-3.5 mr-1" /> {stats.solvedCount}/{stats.totalQuestions} Solved</Badge>
          <Badge tone="blue">Easy: {meta?.difficulties?.easy?.solved || 0}/{meta?.difficulties?.easy?.total || 0}</Badge>
          <Badge tone="amber">Med: {meta?.difficulties?.medium?.solved || 0}/{meta?.difficulties?.medium?.total || 0}</Badge>
          <Badge tone="rose">Hard: {meta?.difficulties?.hard?.solved || 0}/{meta?.difficulties?.hard?.total || 0}</Badge>
          <Badge tone="indigo"><Flame className="h-3.5 w-3.5 mr-1" /> {stats.streakDays}d Streak</Badge>
          <Badge tone={providerStatus.configured ? 'emerald' : 'rose'}>
            Judge0: {providerStatus.configured ? 'Connected' : 'Not Configured'}
          </Badge>
        </div>
      </div>

      {!providerStatus.configured && (
        <StatusBanner
          type="warning"
          title="Isolated Code Execution (Judge0) Not Configured"
          message="Arbitrary code never executes on the main Node.js server. You can browse all problems, study hints/editorials, save notes, bookmark, and draft solutions; Run/Submit controls remain disabled until JUDGE0_API_URL is configured."
        />
      )}

      {msg && <StatusBanner type="success" message={msg} />}
      {error && <StatusBanner type="error" message={error} />}

      {/* Top View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button type="button" onClick={() => setViewTab('problems')} className={`px-4 py-2 rounded-xl text-xs font-semibold ${viewTab === 'problems' ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
            Problem Workspace
          </button>
          <button type="button" onClick={() => setViewTab('roadmap')} className={`px-4 py-2 rounded-xl text-xs font-semibold ${viewTab === 'roadmap' ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
            DSA Learning Roadmap
          </button>
          <button type="button" onClick={openSubmissionsTab} className={`px-4 py-2 rounded-xl text-xs font-semibold ${viewTab === 'submissions' ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-300'}`}>
            All Submissions
          </button>
        </div>
        <button type="button" onClick={handleRandom} className="cp-btn-secondary text-xs py-2">
          <Shuffle className="h-3.5 w-3.5" /> Random Problem
        </button>
      </div>

      {viewTab === 'roadmap' && meta?.roadmap && (
        <div className="grid gap-5 md:grid-cols-3">
          {meta.roadmap.map((tierBlock) => (
            <div key={tierBlock.tier} className="cp-card p-5 space-y-3">
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-indigo-400">
                {tierBlock.tier} Track
              </h2>
              <div className="space-y-2.5">
                {tierBlock.topics.map((t) => {
                  const pct = t.total > 0 ? Math.round((t.solved / t.total) * 100) : 0;
                  return (
                    <button
                      key={t.topic}
                      type="button"
                      onClick={() => {
                        setTopicFilter(t.topic);
                        setViewTab('problems');
                      }}
                      className="w-full text-left rounded-xl border border-slate-800 bg-slate-950/70 p-3 hover:border-indigo-500/40 transition space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-white">{t.topic}</span>
                        <span className="font-mono text-indigo-300">{t.solved}/{t.total}</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {viewTab === 'submissions' && (
        <div className="cp-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Your Submission History</h2>
          {allSubmissions.length === 0 ? (
            <p className="text-xs text-slate-400">No submissions recorded yet (submissions require configured Judge0).</p>
          ) : (
            <div className="divide-y divide-slate-800 text-xs">
              {allSubmissions.map((s) => (
                <div key={s._id} className="py-2.5 flex items-center justify-between">
                  <span className="text-white font-medium">{s.questionId?.title || 'Problem'} ({s.language})</span>
                  <Badge tone={s.status === 'accepted' ? 'emerald' : 'rose'}>{s.status}</Badge>
                  <span className="text-slate-400">{new Date(s.submittedAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {viewTab === 'problems' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          {!fullscreen && (
            <div className="cp-card p-4 grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              <div className="flex gap-1.5 sm:col-span-2">
                <input
                  className="cp-input py-1.5 text-xs"
                  placeholder="Search title, code, or topic..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadQuestions(1)}
                />
                <button type="button" onClick={() => loadQuestions(1)} className="cp-btn-primary py-1.5 px-3 text-xs">Go</button>
              </div>
              <select className="cp-input py-1.5 text-xs" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
                <option value="">All Topics (21)</option>
                {(meta?.topics || []).map((t) => (
                  <option key={t.topic} value={t.topic}>{t.topic} ({t.total})</option>
                ))}
              </select>
              <select className="cp-input py-1.5 text-xs" value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)}>
                <option value="">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select className="cp-input py-1.5 text-xs" value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}>
                <option value="">All Companies</option>
                {(meta?.companies || []).slice(0, 12).map((c) => (
                  <option key={c.company} value={c.company}>{c.company} ({c.count})</option>
                ))}
              </select>
              <select className="cp-input py-1.5 text-xs" value={sortMode} onChange={(e) => setSortMode(e.target.value)}>
                <option value="">Sort: Default</option>
                <option value="difficulty_asc">Difficulty: Easy → Hard</option>
                <option value="difficulty_desc">Difficulty: Hard → Easy</option>
              </select>
              <div className="sm:col-span-3 lg:col-span-6 flex flex-wrap gap-4 text-xs text-slate-300 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={onlyBookmarked} onChange={(e) => setOnlyBookmarked(e.target.checked)} />
                  Bookmarked ({stats.bookmarkedCount || 0})
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={onlyRevision} onChange={(e) => setOnlyRevision(e.target.checked)} />
                  Marked for Revision ({stats.revisionCount || 0})
                </label>
              </div>
            </div>
          )}

          {loading ? (
            <SkeletonCard lines={6} />
          ) : (
            <div className={`grid gap-4 ${fullscreen ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
              {/* Problem List */}
              {!fullscreen && (
                <div className="lg:col-span-4 space-y-2 max-h-[720px] flex flex-col">
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {questions.map((q) => (
                      <div
                        key={q._id}
                        onClick={() => selectQuestion(q._id)}
                        className={`cp-card p-3.5 cursor-pointer transition ${
                          selected?._id === q._id ? 'border-indigo-500 bg-indigo-500/10' : 'hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-xs text-white flex items-center gap-1.5">
                            {q.isSolved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                            <span className="text-slate-500 font-mono">{q.problemCode}</span> {q.title}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookmark(q._id);
                            }}
                            className={q.isBookmarked ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'}
                          >
                            <Bookmark className="h-3.5 w-3.5 fill-current" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                          <Badge tone={q.difficulty === 'easy' ? 'emerald' : q.difficulty === 'medium' ? 'amber' : 'rose'}>
                            {q.difficulty}
                          </Badge>
                          <Badge tone="slate">{q.topic}</Badge>
                          {q.isDailyChallenge && <Badge tone="indigo">Daily</Badge>}
                          {q.isRevisionMarked && <Badge tone="blue">Revise</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Pagination */}
                  <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                    <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total})</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() => {
                          const p = pagination.page - 1;
                          setPage(p);
                          loadQuestions(p);
                        }}
                        className="cp-btn-secondary py-1 px-2.5 text-xs"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => {
                          const p = pagination.page + 1;
                          setPage(p);
                          loadQuestions(p);
                        }}
                        className="cp-btn-secondary py-1 px-2.5 text-xs"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Split Workspace: Left Problem Info + Right Code Editor */}
              {selected && (
                <div className={`${fullscreen ? 'col-span-1' : 'lg:col-span-8'} grid gap-4 ${fullscreen ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
                  {/* Left Panel */}
                  <div className="cp-card p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs text-slate-500">{selected.problemCode}</span>
                          <h2 className="font-display text-lg font-bold text-white">{selected.title}</h2>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <Badge tone={selected.difficulty === 'easy' ? 'emerald' : selected.difficulty === 'medium' ? 'amber' : 'rose'}>
                            {selected.difficulty}
                          </Badge>
                          <Badge tone="blue">{selected.topic}</Badge>
                          {selected.roadmapTier && <Badge tone="slate">{selected.roadmapTier}</Badge>}
                          {(selected.companyTags || []).map((c) => <Badge key={c} tone="indigo">{c}</Badge>)}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleBookmark(selected._id)} className="cp-btn-secondary py-1 px-2.5 text-xs">
                          <Bookmark className={`h-3.5 w-3.5 ${selected.isBookmarked ? 'text-amber-400 fill-current' : ''}`} />
                        </button>
                        <button type="button" onClick={() => handleRevisionToggle(selected._id)} className="cp-btn-secondary py-1 px-2.5 text-xs">
                          <Tag className={`h-3.5 w-3.5 ${selected.isRevisionMarked ? 'text-indigo-400' : ''}`} />
                          {selected.isRevisionMarked ? 'Marked Revise' : 'Revise'}
                        </button>
                      </div>
                    </div>

                    {/* Left Tabs */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      {['description', 'hints', 'editorial', 'notes', 'submissions'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setLeftTab(t)}
                          className={`px-3 py-1.5 rounded-lg capitalize font-medium ${leftTab === t ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40' : 'text-slate-400 hover:text-white'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    {leftTab === 'description' && (
                      <div className="space-y-3 text-sm text-slate-300">
                        <p className="whitespace-pre-line">{selected.statement}</p>
                        {selected.inputFormat && (
                          <div className="text-xs"><strong className="text-white">Input Format:</strong> {selected.inputFormat}</div>
                        )}
                        {selected.outputFormat && (
                          <div className="text-xs"><strong className="text-white">Output Format:</strong> {selected.outputFormat}</div>
                        )}
                        {selected.constraints?.length > 0 && (
                          <div className="text-xs text-slate-400">
                            <strong className="text-white">Constraints:</strong> {selected.constraints.join(' • ')}
                          </div>
                        )}
                        {selected.examples?.map((ex, i) => (
                          <div key={i} className="rounded-xl bg-slate-950 p-3 font-mono text-xs space-y-1">
                            <p><span className="text-slate-500">Input:</span> {ex.input.replace(/\n/g, ' | ')}</p>
                            <p><span className="text-slate-500">Output:</span> {ex.output}</p>
                            {ex.explanation && <p className="font-sans text-slate-400">{ex.explanation}</p>}
                          </div>
                        ))}
                        <div className="text-xs text-slate-400">
                          Expected Complexity: Time <code className="text-indigo-300">{selected.expectedComplexity?.time}</code> • Space <code className="text-indigo-300">{selected.expectedComplexity?.space}</code>
                          {selected.hiddenTestCount > 0 && ` • ${selected.hiddenTestCount} hidden test cases`}
                        </div>
                      </div>
                    )}

                    {leftTab === 'hints' && (
                      <div className="space-y-2 text-xs text-slate-300">
                        {(selected.hints || []).length ? (
                          selected.hints.map((h, i) => (
                            <div key={i} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                              <Sparkles className="h-3.5 w-3.5 inline mr-1.5 text-amber-400" />
                              {h}
                            </div>
                          ))
                        ) : <p className="text-slate-400">No hints listed.</p>}
                      </div>
                    )}

                    {leftTab === 'editorial' && (
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-200 space-y-2">
                        <p className="font-semibold text-indigo-300">Solution Approach & Complexity</p>
                        <p>{selected.editorial || 'Editorial coming soon.'}</p>
                        <p className="text-slate-400">Time: {selected.expectedComplexity?.time} | Space: {selected.expectedComplexity?.space}</p>
                      </div>
                    )}

                    {leftTab === 'notes' && (
                      <div className="space-y-2">
                        <textarea
                          rows={5}
                          className="cp-input text-xs"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Save your personal intuition, edge cases, or mistakes for revision..."
                        />
                        <button type="button" onClick={handleSaveNote} className="cp-btn-primary text-xs py-1.5">
                          <Save className="h-3.5 w-3.5" /> Save Notes
                        </button>
                      </div>
                    )}

                    {leftTab === 'submissions' && (
                      <div className="space-y-2 text-xs">
                        {submissions.length === 0 ? (
                          <p className="text-slate-400">No submissions for this problem yet.</p>
                        ) : (
                          submissions.map((s) => (
                            <div key={s._id} className="flex items-center justify-between rounded-lg bg-slate-950 p-2.5">
                              <span>{s.language} ({s.mode})</span>
                              <Badge tone={s.status === 'accepted' ? 'emerald' : 'rose'}>{s.status}</Badge>
                              <span className="text-slate-500">{new Date(s.submittedAt).toLocaleString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Panel: Code Editor */}
                  <div className="cp-card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select className="cp-input w-44 py-1.5 text-xs" value={language} onChange={(e) => setLanguage(e.target.value)}>
                        <option value="javascript">JavaScript (Node)</option>
                        <option value="python">Python 3</option>
                        <option value="cpp">C++ (GCC)</option>
                        <option value="java">Java (OpenJDK)</option>
                      </select>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setCode(selected.starterCode?.[language] || '')}
                          className="cp-btn-secondary py-1.5 px-2.5 text-xs"
                          title="Reset starter code"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setFullscreen(!fullscreen)}
                          className="cp-btn-secondary py-1.5 px-2.5 text-xs"
                          title="Toggle fullscreen workspace"
                        >
                          {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          disabled={!providerStatus.configured || submitting}
                          onClick={() => handleExecute('run')}
                          className="cp-btn-secondary py-1.5 px-3 text-xs"
                        >
                          <Play className="h-3.5 w-3.5" /> Run Code
                        </button>
                        <button
                          type="button"
                          disabled={!providerStatus.configured || submitting}
                          onClick={() => handleExecute('submit')}
                          className="cp-btn-primary py-1.5 px-3 text-xs"
                        >
                          <Send className="h-3.5 w-3.5" /> {submitting ? 'Running...' : 'Submit'}
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-800">
                      <CodeMirror
                        value={code}
                        height={fullscreen ? '460px' : '320px'}
                        theme="dark"
                        extensions={[LANG_EXTENSIONS[language] || javascript()]}
                        onChange={(val) => setCode(val)}
                      />
                    </div>

                    {execOutput && (
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs space-y-2">
                        <div className="flex items-center gap-2 font-semibold text-white">
                          <Terminal className="h-4 w-4 text-indigo-400" />
                          Execution Output
                        </div>
                        {!execOutput.executed ? (
                          <p className="text-amber-300">{execOutput.message}</p>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <Badge tone={execOutput.submission.status === 'accepted' ? 'emerald' : 'rose'}>
                                {execOutput.submission.status}
                              </Badge>
                              <span className="text-slate-300">
                                Passed {execOutput.submission.resultsSummary?.passedCount} / {execOutput.submission.resultsSummary?.totalCount} test cases
                              </span>
                              {execOutput.submission.resultsSummary?.executionTimeMs !== null && (
                                <span className="text-slate-400">{execOutput.submission.resultsSummary.executionTimeMs} ms</span>
                              )}
                              {execOutput.submission.resultsSummary?.memoryKb !== null && (
                                <span className="text-slate-400">{execOutput.submission.resultsSummary.memoryKb} KB</span>
                              )}
                            </div>
                            {execOutput.submission.resultsSummary?.compileOutput && (
                              <pre className="rounded bg-rose-950/40 p-2 text-rose-200 overflow-x-auto">{execOutput.submission.resultsSummary.compileOutput}</pre>
                            )}
                            {execOutput.submission.resultsSummary?.stderr && (
                              <pre className="rounded bg-rose-950/40 p-2 text-rose-200 overflow-x-auto">{execOutput.submission.resultsSummary.stderr}</pre>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
