import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Download, FileUp, Sparkles, UploadCloud, X } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, LoadingSpinner, StatusBanner } from '../components/UI.jsx';

export function ResumeAnalyzerPage() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [isFresherMode, setIsFresherMode] = useState(true);
  const [includeAI, setIncludeAI] = useState(true);

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [uploadedResume, setUploadedResume] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [editingRecId, setEditingRecId] = useState(null);
  const [editingRecText, setEditingRecText] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    api
      .get('/resumes?limit=20')
      .then((res) => setResumes(res.data || []))
      .catch(() => {});
  }, []);

  const handleUploadAndAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    let resumeIdToUse = selectedResumeId;

    if (file) {
      setUploading(true);
      try {
        const fd = new FormData();
        fd.append('file', file);
        if (title) fd.append('title', title);
        if (targetRole) fd.append('targetRole', targetRole);
        const upRes = await api.post('/resumes', fd);
        const created = upRes.data.resume;
        setUploadedResume(created);
        setResumes((prev) => [created, ...prev]);
        resumeIdToUse = created._id;
        setSelectedResumeId(created._id);

        if (created.extractionStatus === 'failed') {
          setUploading(false);
          setError(
            created.extractionWarnings?.[0] ||
              'Text extraction failed. This PDF may be scanned/image-only.'
          );
          return;
        }
      } catch (err) {
        setUploading(false);
        setError(err.message);
        return;
      } finally {
        setUploading(false);
      }
    }

    if (!resumeIdToUse) {
      setError('Please upload a PDF/DOCX file or select an existing saved resume.');
      return;
    }

    setAnalyzing(true);
    try {
      const anRes = await api.post(`/resumes/${resumeIdToUse}/analyze`, {
        targetRole,
        isFresherMode,
        includeAI
      });
      setAnalysis(anRes.data.analysis);
      setSuccessMsg('Resume analysis completed and saved to your history.');
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRecAction = async (recId, status, editedText) => {
    if (!analysis) return;
    try {
      const payload = { status };
      if (editedText !== undefined) payload.editedText = editedText;
      const res = await api.patch(`/analyses/${analysis._id}/recommendations/${recId}`, payload);
      setAnalysis(res.data.analysis);
      setEditingRecId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownloadPdf = async () => {
    if (!analysis) return;
    try {
      const blob = await api.downloadBlob(`/analyses/${analysis._id}/report`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `careerpilot-analysis-${analysis._id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Resume Analyzer & ATS Scoring</h1>
          <p className="text-sm text-slate-400">
            Upload PDF or DOCX for deterministic 100-point structural checks and separate Gemini AI quality feedback.
          </p>
        </div>
        <Link to="/app/resumes/history" className="cp-btn-secondary text-xs">
          View History & Compare
        </Link>
      </div>

      {error && <StatusBanner type="error" message={error} />}
      {successMsg && <StatusBanner type="success" message={successMsg} />}

      <form onSubmit={handleUploadAndAnalyze} className="cp-card p-6 space-y-5">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) {
              setFile(dropped);
              setSelectedResumeId('');
            }
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
            dragActive ? 'border-indigo-400 bg-indigo-500/10' : 'border-slate-700 bg-slate-950/60'
          }`}
        >
          <UploadCloud className="h-9 w-9 text-indigo-400 mb-2" />
          <p className="text-sm font-medium text-slate-200">
            {file ? `Selected: ${file.name} (${Math.round(file.size / 1024)} KB)` : 'Drag & drop your PDF or DOCX resume here'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Maximum size 5 MB • Magic-byte & MIME validated • Private storage</p>
          <label className="cp-btn-secondary mt-4 cursor-pointer text-xs">
            <FileUp className="h-4 w-4" /> Choose File
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setFile(f);
                  setSelectedResumeId('');
                }
              }}
            />
          </label>
        </div>

        {/* Or pick existing saved resume */}
        {resumes.length > 0 && (
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Or re-analyze an already uploaded resume</label>
            <select
              className="cp-input"
              value={selectedResumeId}
              onChange={(e) => {
                setSelectedResumeId(e.target.value);
                if (e.target.value) setFile(null);
              }}
            >
              <option value="">-- Select saved resume --</option>
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.title} ({r.extractionStatus}) — {new Date(r.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Resume Label (Optional)</label>
            <input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Campus Placement SDE Resume" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Target Role</label>
            <input className="cp-input" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Software Engineer" />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isFresherMode} onChange={(e) => setIsFresherMode(e.target.checked)} />
            Fresher / Student Mode (fair treatment for missing full-time experience)
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={includeAI} onChange={(e) => setIncludeAI(e.target.checked)} />
            Include Gemini AI Content Quality Review
          </label>
        </div>

        <button type="submit" disabled={uploading || analyzing} className="cp-btn-primary">
          {uploading ? 'Uploading & Extracting Text...' : analyzing ? 'Scoring & Reviewing...' : 'Run ATS & AI Analysis'}
        </button>

        {(uploading || analyzing) && (
          <LoadingSpinner label={uploading ? 'Validating file signature and parsing text...' : 'Computing 100-point rubric and running review...'} />
        )}
      </form>

      {uploadedResume && (
        <div className="cp-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <Badge tone={uploadedResume.extractionStatus === 'success' ? 'emerald' : 'amber'}>
              Extraction: {uploadedResume.extractionStatus}
            </Badge>
            <span className="text-slate-300">
              {uploadedResume.wordCount} words • ~{uploadedResume.pageCountEstimate} page(s)
            </span>
          </div>
          {uploadedResume.extractionWarnings?.length > 0 && (
            <span className="text-amber-300">{uploadedResume.extractionWarnings.join(' ')}</span>
          )}
        </div>
      )}

      {/* Results Display */}
      {analysis && (
        <div className="space-y-6">
          <div className="cp-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-indigo-500/30">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <Badge tone="indigo">{analysis.scoreLabel}</Badge>
                <Badge tone={analysis.aiAssessmentStatus === 'completed' ? 'emerald' : 'amber'}>
                  AI Review: {analysis.aiAssessmentStatus}
                </Badge>
              </div>
              <p className="text-4xl font-extrabold text-white pt-1">
                {analysis.score} <span className="text-lg font-normal text-slate-400">/ 100</span>
              </p>
              <p className="text-xs text-slate-400">{analysis.disclaimer}</p>
              {analysis.aiErrorMessage && (
                <p className="text-xs text-amber-300 mt-1">{analysis.aiErrorMessage}</p>
              )}
            </div>
            <button type="button" onClick={handleDownloadPdf} className="cp-btn-primary shrink-0">
              <Download className="h-4 w-4" /> Export Analysis PDF
            </button>
          </div>

          {/* Deterministic 11-criterion rubric */}
          <div className="cp-card p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-display text-lg font-bold text-white">Deterministic 100-Point Rubric Breakdown</h2>
              <Badge tone="blue">Reproducible Heuristics • v{analysis.rubricVersion}</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {analysis.scoringBreakdown.map((item) => (
                <div key={item.key} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{item.name}</span>
                    <span className="font-mono text-sm font-bold text-indigo-400">
                      {item.score} / {item.maxScore}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${Math.round((item.score / item.maxScore) * 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400">{item.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths, Weaknesses & Missing Keywords */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="cp-card p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-emerald-300">Strengths</h3>
              <ul className="space-y-1.5 text-sm text-slate-300 list-disc pl-5">
                {analysis.strengths.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            </div>
            <div className="cp-card p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-amber-300">Gaps & Missing Keywords</h3>
              <ul className="space-y-1.5 text-sm text-slate-300 list-disc pl-5">
                {analysis.weaknesses.map((w, idx) => <li key={idx}>{w}</li>)}
              </ul>
              {analysis.missingKeywords?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {analysis.missingKeywords.map((kw) => (
                    <Badge key={kw} tone="slate">{kw}</Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Grammar, Formatting, Project & Experience Feedback */}
          {(analysis.grammarSuggestions?.length > 0 ||
            analysis.formattingSuggestions?.length > 0 ||
            analysis.projectFeedback?.length > 0 ||
            analysis.experienceFeedback?.length > 0) && (
            <div className="grid gap-6 md:grid-cols-2">
              {(analysis.grammarSuggestions?.length > 0 || analysis.formattingSuggestions?.length > 0) && (
                <div className="cp-card p-5 space-y-2.5">
                  <h3 className="font-display text-base font-bold text-blue-300">Grammar & Formatting Advice</h3>
                  <ul className="space-y-1.5 text-sm text-slate-300 list-disc pl-5">
                    {[...(analysis.grammarSuggestions || []), ...(analysis.formattingSuggestions || [])].map((g, idx) => (
                      <li key={idx}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {(analysis.projectFeedback?.length > 0 || analysis.experienceFeedback?.length > 0) && (
                <div className="cp-card p-5 space-y-2.5">
                  <h3 className="font-display text-base font-bold text-indigo-300">Project & Experience Evaluation</h3>
                  <ul className="space-y-1.5 text-sm text-slate-300 list-disc pl-5">
                    {[...(analysis.projectFeedback || []), ...(analysis.experienceFeedback || [])].map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Editable/Dismissible Recommendations */}
          <div className="cp-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              <h3 className="font-display text-lg font-bold text-white">Actionable Recommendations</h3>
            </div>
            <div className="space-y-3">
              {analysis.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    rec.status === 'dismissed'
                      ? 'border-slate-800/40 bg-slate-950/30 opacity-50'
                      : rec.status === 'accepted'
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-slate-800 bg-slate-950/70'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone={rec.source === 'ai' ? 'indigo' : 'blue'}>{rec.source.toUpperCase()}</Badge>
                      <span className="text-xs text-slate-400">{rec.evidence}</span>
                    </div>
                    {editingRecId === rec.id ? (
                      <div className="flex gap-2 pt-1">
                        <input
                          className="cp-input py-1.5 text-xs"
                          value={editingRecText}
                          onChange={(e) => setEditingRecText(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => handleRecAction(rec.id, 'accepted', editingRecText)}
                          className="cp-btn-primary py-1 px-3 text-xs shrink-0"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-200">{rec.editedText || rec.text}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRecId(rec.id);
                        setEditingRecText(rec.editedText || rec.text);
                      }}
                      className="cp-btn-secondary py-1.5 px-2.5 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecAction(rec.id, 'accepted')}
                      className="cp-btn-secondary py-1.5 px-2.5 text-xs text-emerald-300"
                      title="Accept recommendation"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRecAction(rec.id, 'dismissed')}
                      className="cp-btn-secondary py-1.5 px-2.5 text-xs text-slate-400"
                      title="Dismiss recommendation"
                    >
                      <X className="h-3.5 w-3.5" /> Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
