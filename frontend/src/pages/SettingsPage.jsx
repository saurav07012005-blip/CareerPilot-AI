import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, KeyRound, ShieldAlert, Trash2, UserCheck } from 'lucide-react';
import { api, setStoredToken } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ConfirmDialog, StatusBanner } from '../components/UI.jsx';

export function SettingsPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    degree: user?.degree || '',
    branch: user?.branch || '',
    graduationYear: user?.graduationYear || 2027,
    cgpa: user?.cgpa ?? 8.0,
    preferredRole: user?.preferredRole || '',
    skillsText: (user?.skills || []).join(', '),
    location: user?.location || '',
    githubUrl: user?.githubUrl || '',
    linkedinUrl: user?.linkedinUrl || '',
    portfolioUrl: user?.portfolioUrl || '',
    photo: user?.photo || '',
    emailNotifications: Boolean(user?.preferences?.emailNotifications),
    aiConsentGiven: Boolean(user?.preferences?.aiConsentGiven)
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteForm, setDeleteForm] = useState({ confirmEmail: '', password: '' });
  const [delErr, setDelErr] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    setSaving(true);
    try {
      const skills = form.skillsText.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await api.patch('/users/me', {
        name: form.name,
        college: form.college,
        degree: form.degree,
        branch: form.branch,
        graduationYear: Number(form.graduationYear),
        cgpa: Number(form.cgpa),
        preferredRole: form.preferredRole,
        skills,
        location: form.location,
        githubUrl: form.githubUrl,
        linkedinUrl: form.linkedinUrl,
        portfolioUrl: form.portfolioUrl,
        photo: form.photo,
        preferences: {
          emailNotifications: form.emailNotifications,
          aiConsentGiven: form.aiConsentGiven
        }
      });
      setUser(res.data.user);
      setMsg('Profile and privacy preferences updated.');
    } catch (error) {
      setErr(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      const res = await api.patch('/users/me/password', pwForm);
      setPwMsg(res.data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (error) {
      setPwErr(error.message);
    }
  };

  const handleExportData = async () => {
    try {
      const res = await api.get('/users/me/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `careerpilot-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDeleteAccount = async () => {
    setDelErr('');
    setDeleting(true);
    try {
      await api.delete('/users/me', deleteForm);
      setStoredToken(null);
      setUser(null);
      navigate('/', { replace: true });
    } catch (error) {
      setDelErr(error.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Profile, Privacy & Account Settings</h1>
        <p className="text-sm text-slate-400">Manage your academic details, Gemini AI processing consent, notifications, and data export/deletion.</p>
      </div>

      {/* Privacy Notice */}
      <StatusBanner
        type="info"
        title="Gemini AI Processing & Data Privacy Notice"
        message="When Gemini AI is configured and you run AI analysis, job matching, mock interview evaluation, or Career Assistant chat, relevant resume/prompt excerpts are transmitted securely from our backend to Google Gemini. Uploaded files are stored privately outside public static directories and are never shared with other students."
      />

      {msg && <StatusBanner type="success" message={msg} />}
      {err && <StatusBanner type="error" message={err} />}

      <form onSubmit={handleSaveProfile} className="cp-card p-6 space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <UserCheck className="h-5 w-5 text-indigo-400" />
          Student Profile & Preferences
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Full Name</label>
            <input className="cp-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Preferred Job Role</label>
            <input className="cp-input" value={form.preferredRole} onChange={(e) => setForm({ ...form, preferredRole: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">College / University</label>
            <input className="cp-input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Degree & Branch</label>
            <div className="grid grid-cols-2 gap-2">
              <input className="cp-input" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} />
              <input className="cp-input" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Graduation Year</label>
            <input type="number" className="cp-input" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">CGPA</label>
            <input type="number" step="0.01" className="cp-input" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Technical Skills (comma-separated)</label>
            <input className="cp-input" value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">GitHub URL</label>
            <input className="cp-input" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">LinkedIn URL</label>
            <input className="cp-input" value={form.linkedinUrl} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Profile Photo URL (Optional)</label>
            <input className="cp-input" placeholder="https://..." value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-800 pt-4">
          <label className="flex items-start gap-3 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.aiConsentGiven}
              onChange={(e) => setForm({ ...form, aiConsentGiven: e.target.checked })}
              className="mt-1 rounded border-slate-700 bg-slate-900 text-indigo-500"
            />
            <span>I consent to external Gemini AI processing for resume feedback, matching, and mock interviews when configured.</span>
          </label>
          <label className="flex items-start gap-3 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.emailNotifications}
              onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })}
              className="mt-1 rounded border-slate-700 bg-slate-900 text-indigo-500"
            />
            <span>Opt in to SMTP email reminders for upcoming interviews and deadlines (only sent when SMTP is configured).</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className="cp-btn-primary">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="cp-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <KeyRound className="h-5 w-5 text-blue-400" />
          Change Password
        </div>
        {pwMsg && <StatusBanner type="success" message={pwMsg} />}
        {pwErr && <StatusBanner type="error" message={pwErr} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            required
            className="cp-input"
            placeholder="Current password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
          />
          <input
            type="password"
            required
            minLength={8}
            className="cp-input"
            placeholder="New password (min 8 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
          />
        </div>
        <button type="submit" className="cp-btn-secondary">Update Password</button>
      </form>

      {/* Data Export & Account Deletion */}
      <div className="cp-card p-6 space-y-4 border-rose-500/20">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <ShieldAlert className="h-5 w-5 text-rose-400" />
          Data Portability & Account Deletion
        </div>
        <p className="text-sm text-slate-400">
          Download a complete JSON copy of your profile, resumes, analyses, interviews, and applications, or permanently delete your account and all uploaded files.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleExportData} className="cp-btn-secondary">
            <Download className="h-4 w-4" /> Export My Data (JSON)
          </button>
          <button type="button" onClick={() => setDeleteModal(true)} className="cp-btn-danger">
            <Trash2 className="h-4 w-4" /> Delete Account Permanently
          </button>
        </div>
      </div>

      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="cp-card w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-rose-300">Confirm Permanent Account Deletion</h3>
            <p className="text-sm text-slate-300">This deletes your profile, uploaded resumes, analyses, chats, interviews, and applications permanently.</p>
            {delErr && <StatusBanner type="error" message={delErr} />}
            <input
              type="email"
              className="cp-input"
              placeholder={`Confirm email (${user?.email})`}
              value={deleteForm.confirmEmail}
              onChange={(e) => setDeleteForm({ ...deleteForm, confirmEmail: e.target.value })}
            />
            <input
              type="password"
              className="cp-input"
              placeholder="Enter your password"
              value={deleteForm.password}
              onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
            />
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteModal(false)} className="cp-btn-secondary">Cancel</button>
              <button type="button" onClick={handleDeleteAccount} disabled={deleting} className="cp-btn-danger">
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
