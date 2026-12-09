import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, SkeletonCard, StatusBanner } from '../components/UI.jsx';

const TABS = ['analytics', 'users', 'jobs', 'interviews', 'coding', 'aptitude', 'resources', 'reports', 'integrations', 'audit'];

export function AdminPage() {
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [interviewQs, setInterviewQs] = useState([]);
  const [codingQs, setCodingQs] = useState([]);
  const [aptitudeQs, setAptitudeQs] = useState([]);
  const [resources, setResources] = useState([]);
  const [reports, setReports] = useState([]);
  const [integrations, setIntegrations] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Quick creation forms
  const [newJob, setNewJob] = useState({ title: '', company: '', location: 'India', description: '', requiredSkills: 'JavaScript, React', isDemo: false });
  const [newInterviewQ, setNewInterviewQ] = useState({
    questionCode: '',
    questionText: '',
    category: 'hr',
    subcategory: 'Behavioral',
    difficulty: 'medium'
  });
  const [newResource, setNewResource] = useState({ title: '', url: '', category: 'DSA & Coding', description: '' });
  const [newApt, setNewApt] = useState({ question: '', opt0: '', opt1: '', opt2: '', opt3: '', correctOption: 0, explanation: '', category: 'quantitative', topic: 'Percentages' });
  const [newCoding, setNewCoding] = useState({ title: '', slug: '', topic: 'Arrays', difficulty: 'easy', statement: '' });

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [anRes, uRes, jRes, iqRes, cRes, apRes, rRes, repRes, intRes, logRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users?limit=30'),
        api.get('/jobs?limit=30'),
        api.get('/interviews/questions?limit=30'),
        api.get('/coding/questions?limit=30'),
        api.get('/aptitude/questions?limit=30'),
        api.get('/resources?limit=30'),
        api.get('/admin/reports?limit=30'),
        api.get('/admin/integrations'),
        api.get('/admin/audit-logs?limit=40')
      ]);
      setAnalytics(anRes.data);
      setUsers(uRes.data || []);
      setJobs(jRes.data.items || []);
      setInterviewQs(iqRes.data || []);
      setCodingQs(cRes.data.items || []);
      setAptitudeQs(apRes.data || []);
      setResources(rRes.data || []);
      setReports(repRes.data || []);
      setIntegrations(intRes.data);
      setAuditLogs(logRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUserActive = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}`, { isActive: !u.isActive });
      setMsg(`Updated account status for ${u.email}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/jobs', {
        ...newJob,
        requiredSkills: newJob.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean)
      });
      setNewJob({ title: '', company: '', location: 'India', description: '', requiredSkills: 'JavaScript, React', isDemo: false });
      setMsg('Job listing created and logged in AdminAuditLog.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleArchiveJob = async (id) => {
    try {
      await api.delete(`/admin/jobs/${id}`);
      setMsg('Job listing archived.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateAptitude = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/aptitude-questions', {
        question: newApt.question,
        options: [newApt.opt0, newApt.opt1, newApt.opt2, newApt.opt3],
        correctOption: Number(newApt.correctOption),
        explanation: newApt.explanation,
        category: newApt.category,
        topic: newApt.topic,
        sourceLabel: 'Original Practice Content'
      });
      setNewApt({ question: '', opt0: '', opt1: '', opt2: '', opt3: '', correctOption: 0, explanation: '', category: 'quantitative', topic: 'Percentages' });
      setMsg('Aptitude question created.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/resources', newResource);
      setNewResource({ title: '', url: '', category: 'DSA & Coding', description: '' });
      setMsg('Learning resource added.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateInterviewQ = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/interview-questions', {
        ...newInterviewQ,
        questionCode: newInterviewQ.questionCode || `IQ-ADM-${Date.now().toString().slice(-6)}`
      });
      setNewInterviewQ({ questionCode: '', questionText: '', category: 'hr', subcategory: 'Behavioral', difficulty: 'medium' });
      setMsg('Interview question created and logged in AdminAuditLog.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateCoding = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coding-questions', newCoding);
      setNewCoding({ title: '', slug: '', topic: 'Arrays', difficulty: 'easy', statement: '' });
      setMsg('Coding question created and logged in AdminAuditLog.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleArchiveContent = async (endpoint, label) => {
    try {
      await api.delete(endpoint);
      setMsg(`${label} archived.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleFlag = async (key, currentVal) => {
    try {
      await api.patch('/admin/integrations', { key, value: !currentVal });
      setMsg(`Updated setting ${key}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResolveReport = async (id, status) => {
    try {
      await api.patch(`/admin/reports/${id}`, { status, resolutionNote: `Reviewed via Admin Portal` });
      setMsg(`Report marked ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <SkeletonCard lines={6} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-400" /> Administrator Control Portal
          </h1>
          <p className="text-sm text-slate-400">
            Role-protected management console. All privileged writes are recorded in AdminAuditLog. Private resume text & chat transcripts are excluded.
          </p>
        </div>
      </div>

      {msg && <StatusBanner type="success" message={msg} />}
      {error && <StatusBanner type="error" message={error} />}

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
              tab === t ? 'bg-indigo-600 text-white' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'analytics' && analytics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Total Users</p><p className="text-2xl font-bold text-white mt-1">{analytics.users.totalUsers}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Active Users (7d)</p><p className="text-2xl font-bold text-emerald-400 mt-1">{analytics.users.recentActiveUsers7d}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Resume Analyses</p><p className="text-2xl font-bold text-indigo-400 mt-1">{analytics.modules.totalAnalyses}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Open Moderation Reports</p><p className="text-2xl font-bold text-amber-400 mt-1">{analytics.moderation.openReports}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Interview Bank</p><p className="text-2xl font-bold text-white mt-1">{analytics.modules.activeInterviewQuestions ?? 0}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Coding Problems</p><p className="text-2xl font-bold text-white mt-1">{analytics.modules.activeCodingQuestions}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Aptitude Bank</p><p className="text-2xl font-bold text-white mt-1">{analytics.modules.activeAptitudeQuestions}</p></div>
          <div className="cp-card p-5"><p className="text-xs text-slate-400">Completed Quizzes & Interviews</p><p className="text-2xl font-bold text-white mt-1">{(analytics.modules.completedQuizzes || 0) + (analytics.modules.completedInterviews || 0)}</p></div>
        </div>
      )}

      {tab === 'users' && (
        <div className="cp-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400 uppercase">
              <tr>
                <th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-medium text-white">{u.name}</td>
                  <td className="p-3 text-slate-300">{u.email}</td>
                  <td className="p-3"><Badge tone={u.role === 'admin' ? 'indigo' : 'slate'}>{u.role}</Badge></td>
                  <td className="p-3"><Badge tone={u.isActive ? 'emerald' : 'rose'}>{u.isActive ? 'Active' : 'Suspended'}</Badge></td>
                  <td className="p-3">
                    <button type="button" onClick={() => toggleUserActive(u)} className="cp-btn-secondary py-1 px-2.5 text-xs">
                      {u.isActive ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateJob} className="cp-card p-5 space-y-3">
            <h2 className="font-semibold text-white text-sm">Create Job Listing</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <input required className="cp-input" placeholder="Job Title" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} />
              <input required className="cp-input" placeholder="Company" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} />
              <input className="cp-input" placeholder="Required Skills (comma-sep)" value={newJob.requiredSkills} onChange={(e) => setNewJob({ ...newJob, requiredSkills: e.target.value })} />
            </div>
            <textarea required rows={2} className="cp-input" placeholder="Job description..." value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} />
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={newJob.isDemo} onChange={(e) => setNewJob({ ...newJob, isDemo: e.target.checked })} />
              Mark as Sample Demo Listing
            </label>
            <button type="submit" className="cp-btn-primary text-xs">Publish Job</button>
          </form>
          <div className="space-y-2">
            {jobs.map((j) => (
              <div key={j._id} className="cp-card p-4 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-white">{j.title}</span> — <span className="text-slate-400">{j.company}</span>
                </div>
                <button type="button" onClick={() => handleArchiveJob(j._id)} className="cp-btn-danger py-1 px-2.5 text-xs">Archive</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'interviews' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateInterviewQ} className="cp-card p-5 space-y-3">
            <h2 className="font-semibold text-white text-sm">Add Interview Question</h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <input className="cp-input" placeholder="Code (optional)" value={newInterviewQ.questionCode} onChange={(e) => setNewInterviewQ({ ...newInterviewQ, questionCode: e.target.value })} />
              <select className="cp-input" value={newInterviewQ.category} onChange={(e) => setNewInterviewQ({ ...newInterviewQ, category: e.target.value })}>
                <option value="hr">HR</option>
                <option value="programming_fundamentals">Programming</option>
                <option value="dsa">DSA</option>
                <option value="dbms_sql">DBMS & SQL</option>
                <option value="operating_systems">Operating Systems</option>
                <option value="computer_networks">Computer Networks</option>
                <option value="software_engineering_web">Software Eng & Web</option>
                <option value="project_based">Project-Based</option>
                <option value="company_specific">Company Specific</option>
              </select>
              <input required className="cp-input" placeholder="Subcategory" value={newInterviewQ.subcategory} onChange={(e) => setNewInterviewQ({ ...newInterviewQ, subcategory: e.target.value })} />
              <select className="cp-input" value={newInterviewQ.difficulty} onChange={(e) => setNewInterviewQ({ ...newInterviewQ, difficulty: e.target.value })}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <textarea required rows={2} className="cp-input" placeholder="Interview question prompt..." value={newInterviewQ.questionText} onChange={(e) => setNewInterviewQ({ ...newInterviewQ, questionText: e.target.value })} />
            <button type="submit" className="cp-btn-primary text-xs">Add Interview Question</button>
          </form>
          <div className="cp-card p-5 space-y-2 text-xs">
            <h2 className="font-semibold text-white text-sm">Active Interview Bank Preview ({interviewQs.length})</h2>
            {interviewQs.map((q) => (
              <div key={q._id} className="flex items-center justify-between border-b border-slate-800 py-2 gap-3">
                <span className="text-slate-200"><Badge tone="slate">{q.category}</Badge> {q.questionText}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone="blue">{q.difficulty}</Badge>
                  <button type="button" onClick={() => handleArchiveContent(`/admin/interview-questions/${q._id}`, 'Interview question')} className="cp-btn-danger py-1 px-2 text-xs">Archive</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'coding' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateCoding} className="cp-card p-5 space-y-3">
            <h2 className="font-semibold text-white text-sm">Add Coding Problem</h2>
            <div className="grid gap-3 sm:grid-cols-4">
              <input required className="cp-input" placeholder="Title" value={newCoding.title} onChange={(e) => setNewCoding({ ...newCoding, title: e.target.value })} />
              <input required className="cp-input" placeholder="unique-slug" value={newCoding.slug} onChange={(e) => setNewCoding({ ...newCoding, slug: e.target.value })} />
              <input required className="cp-input" placeholder="Topic (e.g., Arrays)" value={newCoding.topic} onChange={(e) => setNewCoding({ ...newCoding, topic: e.target.value })} />
              <select className="cp-input" value={newCoding.difficulty} onChange={(e) => setNewCoding({ ...newCoding, difficulty: e.target.value })}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <textarea required rows={2} className="cp-input" placeholder="Problem statement..." value={newCoding.statement} onChange={(e) => setNewCoding({ ...newCoding, statement: e.target.value })} />
            <button type="submit" className="cp-btn-primary text-xs">Add Coding Question</button>
          </form>
          <div className="cp-card p-5 space-y-2">
            <h2 className="font-semibold text-white text-sm">Active Coding Questions ({codingQs.length})</h2>
            {codingQs.map((q) => (
              <div key={q._id} className="flex items-center justify-between border-b border-slate-800 py-2 text-xs">
                <span className="text-white font-medium">{q.title} ({q.topic})</span>
                <div className="flex items-center gap-2">
                  <Badge tone="blue">{q.difficulty}</Badge>
                  <button type="button" onClick={() => handleArchiveContent(`/admin/coding-questions/${q._id}`, 'Coding question')} className="cp-btn-danger py-1 px-2 text-xs">Archive</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'aptitude' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateAptitude} className="cp-card p-5 space-y-3">
            <h2 className="font-semibold text-white text-sm">Add Aptitude Practice Question</h2>
            <input required className="cp-input" placeholder="Question prompt" value={newApt.question} onChange={(e) => setNewApt({ ...newApt, question: e.target.value })} />
            <div className="grid gap-2 sm:grid-cols-4">
              <input required className="cp-input" placeholder="Option 1" value={newApt.opt0} onChange={(e) => setNewApt({ ...newApt, opt0: e.target.value })} />
              <input required className="cp-input" placeholder="Option 2" value={newApt.opt1} onChange={(e) => setNewApt({ ...newApt, opt1: e.target.value })} />
              <input required className="cp-input" placeholder="Option 3" value={newApt.opt2} onChange={(e) => setNewApt({ ...newApt, opt2: e.target.value })} />
              <input required className="cp-input" placeholder="Option 4" value={newApt.opt3} onChange={(e) => setNewApt({ ...newApt, opt3: e.target.value })} />
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <select className="cp-input" value={newApt.category} onChange={(e) => setNewApt({ ...newApt, category: e.target.value })}>
                <option value="quantitative">Quantitative</option>
                <option value="logical">Logical</option>
                <option value="verbal">Verbal</option>
                <option value="data_interpretation">Data Interpretation</option>
                <option value="technical">Technical</option>
              </select>
              <input required className="cp-input" placeholder="Topic" value={newApt.topic} onChange={(e) => setNewApt({ ...newApt, topic: e.target.value })} />
              <input required type="number" min={0} max={3} className="cp-input" placeholder="Correct Option Index (0-3)" value={newApt.correctOption} onChange={(e) => setNewApt({ ...newApt, correctOption: e.target.value })} />
            </div>
            <input required className="cp-input" placeholder="Explanation" value={newApt.explanation} onChange={(e) => setNewApt({ ...newApt, explanation: e.target.value })} />
            <button type="submit" className="cp-btn-primary text-xs">Add Question</button>
          </form>
          <div className="cp-card p-5 space-y-2 text-xs">
            <h3 className="font-semibold text-white">Active Questions ({aptitudeQs.length})</h3>
            {aptitudeQs.map((q) => (
              <div key={q._id} className="border-b border-slate-800 py-2 text-slate-300 flex items-center justify-between gap-2">
                <span><Badge tone="slate">{q.category}</Badge> {q.question}</span>
                <button type="button" onClick={() => handleArchiveContent(`/admin/aptitude-questions/${q._id}`, 'Aptitude question')} className="cp-btn-danger py-1 px-2 text-xs shrink-0">Archive</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'resources' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateResource} className="cp-card p-5 space-y-3">
            <h2 className="font-semibold text-white text-sm">Add Learning Resource</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <input required className="cp-input" placeholder="Title" value={newResource.title} onChange={(e) => setNewResource({ ...newResource, title: e.target.value })} />
              <input required type="url" className="cp-input" placeholder="https://..." value={newResource.url} onChange={(e) => setNewResource({ ...newResource, url: e.target.value })} />
              <input required className="cp-input" placeholder="Category" value={newResource.category} onChange={(e) => setNewResource({ ...newResource, category: e.target.value })} />
            </div>
            <button type="submit" className="cp-btn-primary text-xs">Save Resource</button>
          </form>
          <div className="cp-card p-4 space-y-2 text-xs">
            {resources.map((r) => (
              <div key={r._id} className="flex justify-between items-center border-b border-slate-800 py-2">
                <span className="text-white">{r.title} ({r.category})</span>
                <div className="flex items-center gap-3">
                  <a href={r.url} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">Open</a>
                  <button type="button" onClick={() => handleArchiveContent(`/admin/resources/${r._id}`, 'Learning resource')} className="cp-btn-danger py-1 px-2 text-xs">Archive</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="cp-card p-5 space-y-3 text-xs">
          <h2 className="font-semibold text-white text-sm">Reported Content Queue ({reports.length})</h2>
          {reports.length === 0 ? (
            <p className="text-slate-400">No reported items in moderation queue.</p>
          ) : (
            reports.map((rep) => (
              <div key={rep._id} className="border-b border-slate-800 py-3 flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">{rep.entityType}: {rep.reason}</p>
                  <p className="text-slate-400">Status: {rep.status}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleResolveReport(rep._id, 'resolved')} className="cp-btn-secondary py-1 px-2">Resolve</button>
                  <button type="button" onClick={() => handleResolveReport(rep._id, 'dismissed')} className="cp-btn-secondary py-1 px-2">Dismiss</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'integrations' && integrations && (
        <div className="cp-card p-5 space-y-4">
          <h2 className="font-semibold text-white text-sm">Optional Integrations & Feature Toggles (Secrets Redacted)</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(integrations.featureFlags).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <span className="font-mono text-slate-200">{key}</span>
                <button type="button" onClick={() => handleToggleFlag(key, val)} className="cp-btn-secondary py-1 px-3">
                  {val ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            {Object.entries(integrations.providerReadiness).map(([name, status]) => (
              <div key={name} className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs flex justify-between">
                <span className="uppercase text-slate-300">{name}</span>
                <Badge tone={status.configured ? 'emerald' : 'amber'}>{status.configured ? 'Configured' : 'Not Configured'}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="cp-card p-5 space-y-2 text-xs">
          <h2 className="font-semibold text-white text-sm">AdminAuditLog</h2>
          {auditLogs.map((log) => (
            <div key={log._id} className="flex flex-wrap items-center justify-between border-b border-slate-800 py-2">
              <span className="font-mono text-indigo-300">{log.action} • {log.entityType} ({log.entityId})</span>
              <span className="text-slate-400">{log.adminId?.email || 'Admin'} • {new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
