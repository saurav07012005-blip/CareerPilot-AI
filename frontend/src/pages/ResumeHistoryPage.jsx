import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Download, FileText, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, ConfirmDialog, EmptyState, SkeletonCard, StatusBanner } from '../components/UI.jsx';

export function ResumeHistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');
  const [comparison, setComparison] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [anRes, resRes] = await Promise.all([api.get('/analyses?limit=50'), api.get('/resumes?limit=50')]);
      setAnalyses(anRes.data || []);
      setResumes(resRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCompare = async () => {
    if (!compareA || !compareB || compareA === compareB) {
      setError('Select two different analyses to compare.');
      return;
    }
    setError('');
    try {
      const res = await api.get(`/analyses/compare?firstId=${compareA}&secondId=${compareB}`);
      setComparison(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownloadPdf = async (id) => {
    try {
      const blob = await api.downloadBlob(`/analyses/${id}/report`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `careerpilot-analysis-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint = deleteTarget.type === 'analysis' ? `/analyses/${deleteTarget.id}` : `/resumes/${deleteTarget.id}`;
      await api.delete(endpoint);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <SkeletonCard lines={5} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Resume History & Score Comparison</h1>
          <p className="text-sm text-slate-400">Review saved resumes, compare past ATS scores, export PDF reports, or securely delete records.</p>
        </div>
        <Link to="/app/resumes/analyzer" className="cp-btn-primary text-xs">Analyze New Resume</Link>
      </div>

      {error && <StatusBanner type="error" message={error} />}

      {/* Comparison Widget */}
      {analyses.length >= 2 && (
        <div className="cp-card p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold text-white text-sm">
            <ArrowLeftRight className="h-4 w-4 text-indigo-400" />
            Compare Two Saved Analyses
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <select className="cp-input" value={compareA} onChange={(e) => setCompareA(e.target.value)}>
              <option value="">Baseline Analysis</option>
              {analyses.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.resumeId?.title || 'Resume'} ({a.score}/100) — {new Date(a.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
            <select className="cp-input" value={compareB} onChange={(e) => setCompareB(e.target.value)}>
              <option value="">Updated Analysis</option>
              {analyses.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.resumeId?.title || 'Resume'} ({a.score}/100) — {new Date(a.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
            <button type="button" onClick={handleCompare} className="cp-btn-primary text-xs">Compare Scores</button>
          </div>

          {comparison && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-200">Overall Score Change</span>
                <Badge tone={comparison.overallDelta >= 0 ? 'emerald' : 'rose'}>
                  {comparison.overallDelta >= 0 ? `+${comparison.overallDelta}` : comparison.overallDelta} pts
                </Badge>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {comparison.sectionDiff.map((d) => (
                  <div key={d.key} className="flex items-center justify-between rounded-lg bg-slate-900 px-3 py-2 text-xs">
                    <span className="text-slate-300">{d.name}</span>
                    <span className="font-mono">
                      {d.firstScore} → {d.secondScore}{' '}
                      <span className={d.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        ({d.delta >= 0 ? `+${d.delta}` : d.delta})
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analysis Records */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-white">Saved Analyses ({analyses.length})</h2>
        {analyses.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No resume analyses saved yet"
            description="Run an analysis on the Resume Analyzer page to build your history and export PDF reports."
            action={<Link to="/app/resumes/analyzer" className="cp-btn-primary text-xs">Go to Resume Analyzer</Link>}
          />
        ) : (
          <div className="grid gap-3">
            {analyses.map((a) => (
              <div key={a._id} className="cp-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-semibold text-white">{a.resumeId?.title || 'Resume'}</span>
                    <Badge tone="indigo">{a.score}/100 Estimated</Badge>
                    <Badge tone={a.aiAssessmentStatus === 'completed' ? 'emerald' : 'amber'}>AI: {a.aiAssessmentStatus}</Badge>
                  </div>
                  <p className="text-xs text-slate-400">
                    Role: {a.targetRole || 'General'} • {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleDownloadPdf(a._id)} className="cp-btn-secondary py-1.5 px-3 text-xs">
                    <Download className="h-3.5 w-3.5" /> PDF Report
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'analysis', id: a._id, label: a.resumeId?.title || 'this analysis' })}
                    className="cp-btn-danger py-1.5 px-3 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Uploaded Resume Records */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-white">Uploaded Resume Files ({resumes.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {resumes.map((r) => (
            <div key={r._id} className="cp-card p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-white text-sm">{r.title}</p>
                <p className="text-xs text-slate-400">
                  {r.fileMeta?.originalName} • {r.extractionStatus} • {r.wordCount} words
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget({ type: 'resume', id: r._id, label: r.title })}
                className="cp-btn-danger py-1.5 px-2.5 text-xs shrink-0"
                title="Delete file and analyses"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Secure Deletion"
        description={`Are you sure you want to permanently delete "${deleteTarget?.label}"? Uploaded files and associated records will be removed.`}
        confirmLabel="Delete Permanently"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
