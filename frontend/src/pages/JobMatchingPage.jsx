import { useEffect, useState } from 'react';
import { Check, FileUp, Sparkles, Target, X } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, EmptyState, StatusBanner } from '../components/UI.jsx';

export function JobMatchingPage() {
  const [resumes, setResumes] = useState([]);
  const [versions, setVersions] = useState([]);
  const [history, setHistory] = useState([]);

  const [sourceSelection, setSourceSelection] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jdFile, setJdFile] = useState(null);

  const [activeMatch, setActiveMatch] = useState(null);
  const [optSectionName, setOptSectionName] = useState('Summary');
  const [optOriginalText, setOptOriginalText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/resumes?limit=20'), api.get('/resume-versions?limit=20'), api.get('/job-matches?limit=20')])
      .then(([rRes, vRes, mRes]) => {
        setResumes(rRes.data || []);
        setVersions(vRes.data || []);
        setHistory(mRes.data || []);
        if (rRes.data?.length) setSourceSelection(`resume:${rRes.data[0]._id}`);
        else if (vRes.data?.length) setSourceSelection(`version:${vRes.data[0]._id}`);
      })
      .catch(() => {});
  }, []);

  const handleRunMatch = async (e) => {
    e.preventDefault();
    setError('');
    if (!sourceSelection) {
      setError('Upload or build a resume first before running job matching.');
      return;
    }

    const [kind, id] = sourceSelection.split(':');
    setLoading(true);
    try {
      let res;
      if (jdFile) {
        const fd = new FormData();
        fd.append('file', jdFile);
        if (kind === 'resume') fd.append('resumeId', id);
        else fd.append('resumeVersionId', id);
        if (jobTitle) fd.append('jobTitle', jobTitle);
        if (company) fd.append('company', company);
        res = await api.post('/job-matches', fd);
      } else {
        res = await api.post('/job-matches', {
          ...(kind === 'resume' ? { resumeId: id } : { resumeVersionId: id }),
          jobTitle,
          company,
          jobDescription
        });
      }
      setActiveMatch(res.data.match);
      setHistory((prev) => [res.data.match, ...prev]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSection = async (sectionId, status) => {
    if (!activeMatch) return;
    try {
      const res = await api.patch(`/job-matches/${activeMatch._id}/optimize/${sectionId}`, { status });
      setActiveMatch(res.data.match);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRequestOptimize = async (e) => {
    e.preventDefault();
    if (!activeMatch || !optOriginalText.trim()) return;
    setError('');
    try {
      const res = await api.post(`/job-matches/${activeMatch._id}/optimize`, {
        sectionName: optSectionName,
        originalText: optOriginalText
      });
      setActiveMatch(res.data.match);
      setOptOriginalText('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Job Description Matching</h1>
        <p className="text-sm text-slate-400">
          Compare any pasted or uploaded job description against your saved resume and review truthful section optimizations.
        </p>
      </div>

      {error && <StatusBanner type="error" message={error} />}

      <form onSubmit={handleRunMatch} className="cp-card p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Select Saved Resume / Version</label>
            <select className="cp-input" value={sourceSelection} onChange={(e) => setSourceSelection(e.target.value)}>
              <option value="">-- Choose Resume --</option>
              {resumes.map((r) => (
                <option key={r._id} value={`resume:${r._id}`}>Uploaded: {r.title}</option>
              ))}
              {versions.map((v) => (
                <option key={v._id} value={`version:${v._id}`}>Builder: {v.title} ({v.versionLabel})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Target Job Title</label>
            <input className="cp-input" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g., Full Stack Developer" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Company (Optional)</label>
            <input className="cp-input" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g., Acme Cloud" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Paste Job Description</label>
          <textarea
            rows={5}
            className="cp-input"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste required skills, responsibilities, experience, and qualifications..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="cp-btn-secondary cursor-pointer text-xs">
            <FileUp className="h-4 w-4" />
            {jdFile ? `File: ${jdFile.name}` : 'Or Upload JD (PDF/DOCX)'}
            <input type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => setJdFile(e.target.files?.[0] || null)} />
          </label>
          <button type="submit" disabled={loading} className="cp-btn-primary">
            <Target className="h-4 w-4" /> {loading ? 'Matching...' : 'Analyze Job Match'}
          </button>
        </div>
      </form>

      {activeMatch && (
        <div className="space-y-5">
          <div className="cp-card p-6 grid gap-4 sm:grid-cols-5 items-center border-indigo-500/30">
            <div>
              <p className="text-xs text-slate-400">Overall Match</p>
              <p className="text-3xl font-extrabold text-indigo-400">{activeMatch.overallScore}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Skills Match</p>
              <p className="text-xl font-bold text-white">{activeMatch.matchBreakdown?.skillsMatch}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Experience Fit</p>
              <p className="text-xl font-bold text-white">{activeMatch.matchBreakdown?.experienceMatch}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Education Fit</p>
              <p className="text-xl font-bold text-white">{activeMatch.matchBreakdown?.educationMatch}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Keywords</p>
              <p className="text-xl font-bold text-white">{activeMatch.matchBreakdown?.keywordMatch}%</p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="cp-card p-5 space-y-3">
              <h3 className="font-semibold text-emerald-300 text-sm">Matched Skills & Evidence</h3>
              <div className="flex flex-wrap gap-1.5">
                {activeMatch.matchedSkills.map((s) => <Badge key={s} tone="emerald">{s}</Badge>)}
              </div>
              <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                {activeMatch.matchedEvidence.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
            <div className="cp-card p-5 space-y-3">
              <h3 className="font-semibold text-rose-300 text-sm">Missing Skills & Requirements</h3>
              <div className="flex flex-wrap gap-1.5">
                {activeMatch.missingSkills.map((s) => <Badge key={s} tone="rose">{s}</Badge>)}
              </div>
              <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                {activeMatch.missingRequirements.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          </div>

          {activeMatch.recommendations?.length > 0 && (
            <div className="cp-card p-5 space-y-2">
              <h3 className="font-semibold text-indigo-300 text-sm">Truthful Keyword & Tailoring Recommendations</h3>
              <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                {activeMatch.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
              </ul>
            </div>
          )}

          {/* Request Section Optimization */}
          <form onSubmit={handleRequestOptimize} className="cp-card p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" /> Optimize a Resume Section for This Role
            </h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <input className="cp-input text-xs" placeholder="Section (e.g. Summary, Project)" value={optSectionName} onChange={(e) => setOptSectionName(e.target.value)} />
              <input className="cp-input text-xs sm:col-span-2" placeholder="Paste your existing section text..." value={optOriginalText} onChange={(e) => setOptOriginalText(e.target.value)} />
              <button type="submit" className="cp-btn-secondary text-xs">Generate Tailored Draft</button>
            </div>
          </form>

          {activeMatch.optimizedSections?.length > 0 && (
            <div className="cp-card p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" /> Suggested Section Optimizations (Student Review Required)
              </h3>
              {activeMatch.optimizedSections.map((sec) => (
                <div key={sec.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{sec.sectionName}</span>
                    <Badge tone={sec.status === 'approved' ? 'emerald' : sec.status === 'rejected' ? 'rose' : 'amber'}>
                      {sec.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-300">{sec.suggestedText}</p>
                  <p className="text-[11px] text-slate-500">{sec.factualPreservationNote}</p>
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => handleReviewSection(sec.id, 'approved')} className="cp-btn-secondary py-1 px-2.5 text-xs text-emerald-300">
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button type="button" onClick={() => handleReviewSection(sec.id, 'rejected')} className="cp-btn-secondary py-1 px-2.5 text-xs text-rose-300">
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Match History */}
      <div className="cp-card p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-white">Saved Match History</h2>
        {history.length === 0 ? (
          <EmptyState icon={Target} title="No job matches saved yet" description="Run your first match above to store role comparisons." />
        ) : (
          <div className="divide-y divide-slate-800">
            {history.map((m) => (
              <button
                key={m._id}
                type="button"
                onClick={() => setActiveMatch(m)}
                className="w-full text-left py-3 flex items-center justify-between hover:bg-slate-900/60 px-2 rounded-lg transition"
              >
                <div>
                  <p className="text-sm font-medium text-white">{m.jobTitle} {m.company ? `at ${m.company}` : ''}</p>
                  <p className="text-xs text-slate-400">Resume: {m.resumeLabel} • {new Date(m.createdAt).toLocaleDateString()}</p>
                </div>
                <Badge tone="indigo">{m.overallScore}% match</Badge>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
