import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Copy, Download, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Badge, ConfirmDialog, StatusBanner } from '../components/UI.jsx';

const TEMPLATES = [
  { id: 'fresher-resume', label: 'Fresher Resume' },
  { id: 'software-developer', label: 'Software Developer' },
  { id: 'modern-professional', label: 'Modern Professional' },
  { id: 'classic-ats', label: 'Classic ATS' },
  { id: 'minimal-professional', label: 'Minimal Professional' }
];

const EMPTY_CONTENT = (user) => ({
  personalDetails: {
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    location: user?.location || '',
    linkedin: user?.linkedinUrl || '',
    github: user?.githubUrl || '',
    portfolio: user?.portfolioUrl || ''
  },
  summary: '',
  education: [
    {
      degree: user?.degree ? `${user.degree} in ${user.branch || 'Engineering'}` : 'B.Tech in Computer Science',
      institution: user?.college || '',
      year: user?.graduationYear ? String(user.graduationYear) : '2027',
      gpa: user?.cgpa ? String(user.cgpa) : ''
    }
  ],
  skills: user?.skills || [],
  projects: [{ title: '', techStack: '', description: '', link: '' }],
  internships: [],
  experience: [],
  certifications: [],
  achievements: [],
  positionsOfResponsibility: [],
  activities: [],
  languages: ['English']
});

export function ResumeBuilderPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [versions, setVersions] = useState([]);
  const [activeId, setActiveId] = useState(id || '');
  const [title, setTitle] = useState('Campus Placement Resume');
  const [versionLabel, setVersionLabel] = useState('v1');
  const [template, setTemplate] = useState('fresher-resume');
  const [content, setContent] = useState(() => EMPTY_CONTENT(user));

  const [saveState, setSaveState] = useState('');
  const [error, setError] = useState('');
  const [aiNote, setAiNote] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const loadVersions = async () => {
    try {
      const res = await api.get('/resume-versions?limit=30');
      const list = res.data || [];
      setVersions(list);
      if (id) {
        const match = list.find((v) => v._id === id);
        if (match) selectVersion(match);
      } else if (list.length > 0 && !activeId) {
        selectVersion(list[0]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadVersions();
  }, [id]);

  const selectVersion = (v) => {
    setActiveId(v._id);
    setTitle(v.title);
    setVersionLabel(v.versionLabel || 'v1');
    setTemplate(v.template || 'fresher-resume');
    setContent({ ...EMPTY_CONTENT(user), ...(v.structuredContent || {}) });
    setSaveState('');
  };

  const handleCreateNew = async () => {
    setError('');
    try {
      const res = await api.post('/resume-versions', {
        title: `New Resume (${versions.length + 1})`,
        versionLabel: 'v1',
        template: 'fresher-resume',
        structuredContent: EMPTY_CONTENT(user)
      });
      const created = res.data.version;
      setVersions((prev) => [created, ...prev]);
      selectVersion(created);
      setSaveState('Created new resume document.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async () => {
    setError('');
    setSaveState('Saving...');
    try {
      if (!activeId) {
        const res = await api.post('/resume-versions', { title, versionLabel, template, structuredContent: content });
        const created = res.data.version;
        setVersions((prev) => [created, ...prev]);
        setActiveId(created._id);
      } else {
        const res = await api.patch(`/resume-versions/${activeId}`, { title, versionLabel, template, structuredContent: content });
        setVersions((prev) => prev.map((v) => (v._id === activeId ? res.data.version : v)));
      }
      setSaveState(`Saved at ${new Date().toLocaleTimeString()}`);
    } catch (err) {
      setError(err.message);
      setSaveState('');
    }
  };

  const handleDuplicate = async () => {
    if (!activeId) return;
    try {
      const res = await api.post(`/resume-versions/${activeId}/duplicate`, {});
      setVersions((prev) => [res.data.version, ...prev]);
      selectVersion(res.data.version);
      setSaveState('Duplicated version.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/resume-versions/${deleteId}`);
      const remaining = versions.filter((v) => v._id !== deleteId);
      setVersions(remaining);
      setDeleteId(null);
      if (remaining.length > 0) selectVersion(remaining[0]);
      else {
        setActiveId('');
        setContent(EMPTY_CONTENT(user));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExportPdf = async () => {
    if (!activeId) {
      setError('Save your resume version first before exporting PDF.');
      return;
    }
    try {
      const blob = await api.downloadBlob(`/resume-versions/${activeId}/pdf`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title.replace(/[^a-z0-9-_]/gi, '_')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleImproveText = async (currentText, onApply) => {
    setAiNote('');
    try {
      const res = await api.post('/resume-versions/improve-text', {
        text: currentText,
        role: user?.preferredRole || 'Software Engineer'
      });
      onApply(res.data.improvedText);
      setAiNote(`[${res.data.source.toUpperCase()}] ${res.data.factualPreservationNote}`);
    } catch (err) {
      setError(err.message);
    }
  };

  const moveItem = (arrKey, idx, dir) => {
    const arr = [...(content[arrKey] || [])];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    setContent((prev) => ({ ...prev, [arrKey]: arr }));
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Resume Builder & Templates</h1>
          <p className="text-sm text-slate-400">Create tailored versions across 5 ATS-friendly templates with live preview and text-selectable PDF export.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleCreateNew} className="cp-btn-secondary text-xs"><Plus className="h-4 w-4" /> New</button>
          {activeId && (
            <>
              <button type="button" onClick={handleDuplicate} className="cp-btn-secondary text-xs"><Copy className="h-4 w-4" /> Duplicate</button>
              <button type="button" onClick={() => setDeleteId(activeId)} className="cp-btn-danger text-xs"><Trash2 className="h-4 w-4" /> Delete</button>
            </>
          )}
          <button type="button" onClick={handleSave} className="cp-btn-primary text-xs"><Save className="h-4 w-4" /> Save</button>
          <button type="button" onClick={handleExportPdf} className="cp-btn-secondary text-xs"><Download className="h-4 w-4" /> Export PDF</button>
        </div>
      </div>

      {error && <StatusBanner type="error" message={error} />}
      {aiNote && <StatusBanner type="info" message={aiNote} />}
      {saveState && <p className="text-xs text-emerald-400 font-medium">{saveState}</p>}

      {/* Document selector + template switcher */}
      <div className="cp-card p-4 grid gap-3 sm:grid-cols-4">
        <select className="cp-input" value={activeId} onChange={(e) => {
          const found = versions.find((v) => v._id === e.target.value);
          if (found) selectVersion(found);
        }}>
          <option value="">Unsaved Draft</option>
          {versions.map((v) => (
            <option key={v._id} value={v._id}>{v.title} ({v.versionLabel})</option>
          ))}
        </select>
        <input className="cp-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resume Document Title" />
        <input className="cp-input" value={versionLabel} onChange={(e) => setVersionLabel(e.target.value)} placeholder="Version label (e.g. SDE-v1)" />
        <select className="cp-input" value={template} onChange={(e) => setTemplate(e.target.value)}>
          {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </div>

      {/* Split Editor + Live Preview */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Editor Pane */}
        <div className="cp-card p-5 space-y-5 max-h-[800px] overflow-y-auto">
          <div className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400">Personal Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="cp-input" placeholder="Full Name" value={content.personalDetails.fullName} onChange={(e) => setContent({ ...content, personalDetails: { ...content.personalDetails, fullName: e.target.value } })} />
              <input className="cp-input" placeholder="Email" value={content.personalDetails.email} onChange={(e) => setContent({ ...content, personalDetails: { ...content.personalDetails, email: e.target.value } })} />
              <input className="cp-input" placeholder="Phone" value={content.personalDetails.phone} onChange={(e) => setContent({ ...content, personalDetails: { ...content.personalDetails, phone: e.target.value } })} />
              <input className="cp-input" placeholder="Location" value={content.personalDetails.location} onChange={(e) => setContent({ ...content, personalDetails: { ...content.personalDetails, location: e.target.value } })} />
              <input className="cp-input" placeholder="GitHub URL" value={content.personalDetails.github} onChange={(e) => setContent({ ...content, personalDetails: { ...content.personalDetails, github: e.target.value } })} />
              <input className="cp-input" placeholder="LinkedIn URL" value={content.personalDetails.linkedin} onChange={(e) => setContent({ ...content, personalDetails: { ...content.personalDetails, linkedin: e.target.value } })} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400">Summary / Objective</h2>
              {content.summary?.length >= 10 && (
                <button
                  type="button"
                  onClick={() => handleImproveText(content.summary, (txt) => setContent({ ...content, summary: txt }))}
                  className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Improve Wording
                </button>
              )}
            </div>
            <textarea rows={3} className="cp-input" value={content.summary} onChange={(e) => setContent({ ...content, summary: e.target.value })} placeholder="Concise summary grounded in your skills and projects..." />
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400">Skills (comma-separated)</h2>
            <input
              className="cp-input"
              value={(content.skills || []).join(', ')}
              onChange={(e) => setContent({ ...content, skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            />
          </div>

          {/* Education Repeatable */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400">Education</h2>
              <button
                type="button"
                onClick={() => setContent({ ...content, education: [...(content.education || []), { degree: '', institution: '', year: '', gpa: '' }] })}
                className="text-xs text-indigo-400 hover:underline"
              >
                + Add Education
              </button>
            </div>
            {(content.education || []).map((edu, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="cp-input py-1.5 text-xs" placeholder="Degree" value={edu.degree || ''} onChange={(e) => {
                    const next = [...content.education];
                    next[idx] = { ...edu, degree: e.target.value };
                    setContent({ ...content, education: next });
                  }} />
                  <input className="cp-input py-1.5 text-xs" placeholder="Institution" value={edu.institution || ''} onChange={(e) => {
                    const next = [...content.education];
                    next[idx] = { ...edu, institution: e.target.value };
                    setContent({ ...content, education: next });
                  }} />
                  <input className="cp-input py-1.5 text-xs" placeholder="Year" value={edu.year || ''} onChange={(e) => {
                    const next = [...content.education];
                    next[idx] = { ...edu, year: e.target.value };
                    setContent({ ...content, education: next });
                  }} />
                  <input className="cp-input py-1.5 text-xs" placeholder="CGPA / %" value={edu.gpa || ''} onChange={(e) => {
                    const next = [...content.education];
                    next[idx] = { ...edu, gpa: e.target.value };
                    setContent({ ...content, education: next });
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Projects Repeatable with Reordering */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400">Projects</h2>
              <button
                type="button"
                onClick={() => setContent({ ...content, projects: [...(content.projects || []), { title: '', techStack: '', description: '', link: '' }] })}
                className="text-xs text-indigo-400 hover:underline"
              >
                + Add Project
              </button>
            </div>
            {(content.projects || []).map((proj, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">Project #{idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveItem('projects', idx, -1)} className="p-1 text-slate-400 hover:text-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => moveItem('projects', idx, 1)} className="p-1 text-slate-400 hover:text-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => {
                      const next = content.projects.filter((_, i) => i !== idx);
                      setContent({ ...content, projects: next });
                    }} className="p-1 text-rose-400 hover:text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <input className="cp-input py-1.5 text-xs" placeholder="Project Title" value={proj.title || ''} onChange={(e) => {
                  const next = [...content.projects];
                  next[idx] = { ...proj, title: e.target.value };
                  setContent({ ...content, projects: next });
                }} />
                <input className="cp-input py-1.5 text-xs" placeholder="Tech Stack (e.g., React, Node.js, MongoDB)" value={proj.techStack || ''} onChange={(e) => {
                  const next = [...content.projects];
                  next[idx] = { ...proj, techStack: e.target.value };
                  setContent({ ...content, projects: next });
                }} />
                <textarea rows={2} className="cp-input py-1.5 text-xs" placeholder="Description & impact..." value={proj.description || ''} onChange={(e) => {
                  const next = [...content.projects];
                  next[idx] = { ...proj, description: e.target.value };
                  setContent({ ...content, projects: next });
                }} />
                {proj.description?.length >= 10 && (
                  <button
                    type="button"
                    onClick={() => handleImproveText(proj.description, (txt) => {
                      const next = [...content.projects];
                      next[idx] = { ...proj, description: txt };
                      setContent({ ...content, projects: next });
                    })}
                    className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3" /> Improve Wording Truthfully
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Internships / Certifications / Achievements */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-400">Internships & Experience</h2>
              <button
                type="button"
                onClick={() => setContent({ ...content, internships: [...(content.internships || []), { role: '', company: '', duration: '', description: '' }] })}
                className="text-xs text-indigo-400 hover:underline"
              >
                + Add Internship
              </button>
            </div>
            {(content.internships || []).map((intern, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input className="cp-input py-1.5 text-xs" placeholder="Role" value={intern.role || ''} onChange={(e) => {
                    const next = [...content.internships];
                    next[idx] = { ...intern, role: e.target.value };
                    setContent({ ...content, internships: next });
                  }} />
                  <input className="cp-input py-1.5 text-xs" placeholder="Company" value={intern.company || ''} onChange={(e) => {
                    const next = [...content.internships];
                    next[idx] = { ...intern, company: e.target.value };
                    setContent({ ...content, internships: next });
                  }} />
                  <input className="cp-input py-1.5 text-xs" placeholder="Duration" value={intern.duration || ''} onChange={(e) => {
                    const next = [...content.internships];
                    next[idx] = { ...intern, duration: e.target.value };
                    setContent({ ...content, internships: next });
                  }} />
                </div>
                <textarea rows={2} className="cp-input py-1.5 text-xs" placeholder="Key responsibilities & outcomes..." value={intern.description || ''} onChange={(e) => {
                  const next = [...content.internships];
                  next[idx] = { ...intern, description: e.target.value };
                  setContent({ ...content, internships: next });
                }} />
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">Certifications (one per line)</h2>
              <textarea
                rows={3}
                className="cp-input text-xs"
                value={(content.certifications || []).map((c) => (typeof c === 'string' ? c : c.name)).join('\n')}
                onChange={(e) => setContent({ ...content, certifications: e.target.value.split('\n').filter(Boolean) })}
              />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">Achievements (one per line)</h2>
              <textarea
                rows={3}
                className="cp-input text-xs"
                value={(content.achievements || []).join('\n')}
                onChange={(e) => setContent({ ...content, achievements: e.target.value.split('\n').filter(Boolean) })}
              />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">Positions of Responsibility (one per line)</h2>
              <textarea
                rows={2}
                className="cp-input text-xs"
                value={(content.positionsOfResponsibility || []).join('\n')}
                onChange={(e) => setContent({ ...content, positionsOfResponsibility: e.target.value.split('\n').filter(Boolean) })}
              />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">Activities & Languages</h2>
              <input
                className="cp-input text-xs mb-2"
                placeholder="Activities (comma-separated)"
                value={(content.activities || []).join(', ')}
                onChange={(e) => setContent({ ...content, activities: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
              />
              <input
                className="cp-input text-xs"
                placeholder="Languages (comma-separated)"
                value={(content.languages || []).join(', ')}
                onChange={(e) => setContent({ ...content, languages: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
              />
            </div>
          </div>
        </div>

        {/* Live Preview Sheet */}
        <div className="rounded-2xl bg-white text-slate-900 p-8 shadow-2xl space-y-4 max-h-[800px] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className={template === 'classic-ats' ? 'text-center w-full' : ''}>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {content.personalDetails.fullName || 'Your Name'}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                {[content.personalDetails.email, content.personalDetails.phone, content.personalDetails.location, content.personalDetails.github, content.personalDetails.linkedin]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            </div>
          </div>

          {content.summary && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Summary</h3>
              <p className="text-xs leading-relaxed text-slate-700">{content.summary}</p>
            </div>
          )}

          {content.education?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Education</h3>
              {content.education.map((edu, i) => (
                <div key={i} className="text-xs text-slate-800 flex justify-between py-0.5">
                  <span className="font-semibold">{edu.degree} — {edu.institution}</span>
                  <span className="text-slate-600">{[edu.year, edu.gpa ? `CGPA: ${edu.gpa}` : ''].filter(Boolean).join(' | ')}</span>
                </div>
              ))}
            </div>
          )}

          {content.skills?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Technical Skills</h3>
              <p className="text-xs text-slate-700">{content.skills.join(', ')}</p>
            </div>
          )}

          {content.projects?.some((p) => p.title) && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Projects</h3>
              {content.projects.filter((p) => p.title).map((p, i) => (
                <div key={i} className="mb-2">
                  <p className="text-xs font-bold text-slate-900">{p.title} {p.techStack ? <span className="font-normal text-slate-600">({p.techStack})</span> : ''}</p>
                  <p className="text-xs text-slate-700">{p.description}</p>
                </div>
              ))}
            </div>
          )}

          {content.internships?.some((x) => x.role || x.company) && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Internships</h3>
              {content.internships.map((x, i) => (
                <div key={i} className="mb-2">
                  <p className="text-xs font-bold text-slate-900">{x.role} — {x.company} <span className="font-normal text-slate-600">({x.duration})</span></p>
                  <p className="text-xs text-slate-700">{x.description}</p>
                </div>
              ))}
            </div>
          )}

          {content.certifications?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Certifications</h3>
              <ul className="list-disc pl-4 text-xs text-slate-700">
                {content.certifications.map((c, i) => <li key={i}>{typeof c === 'string' ? c : c.name}</li>)}
              </ul>
            </div>
          )}

          {content.achievements?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 border-b border-slate-200 pb-0.5 mb-1">Achievements</h3>
              <ul className="list-disc pl-4 text-xs text-slate-700">
                {content.achievements.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Resume Version"
        description="Are you sure you want to delete this resume version? This action cannot be undone."
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
