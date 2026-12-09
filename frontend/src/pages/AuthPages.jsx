import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';
import { StatusBanner } from '../components/UI.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verifyToken = searchParams.get('verifyToken');
  const [verifyMsg, setVerifyMsg] = useState('');

  const handleVerifyEmail = async () => {
    try {
      await api.post('/auth/verify-email', { token: verifyToken });
      setVerifyMsg('Email verified successfully. You can now sign in.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login({ email, password });
      const target = location.state?.from || (data.user.role === 'admin' ? '/admin' : '/app/dashboard');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="cp-card w-full max-w-md p-7 space-y-6">
        <div className="space-y-1 text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-display text-xl font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-sm">CP</span>
            CareerPilot AI
          </Link>
          <h1 className="text-2xl font-bold text-white pt-2">Sign in to your account</h1>
          <p className="text-sm text-slate-400">Access your personalized placement preparation workspace</p>
        </div>

        {verifyToken && !verifyMsg && (
          <StatusBanner type="info" title="Email Verification Link Detected">
            <button type="button" onClick={handleVerifyEmail} className="cp-btn-primary mt-2 py-1.5 px-3 text-xs">
              Confirm Email Verification
            </button>
          </StatusBanner>
        )}
        {verifyMsg && <StatusBanner type="success" message={verifyMsg} />}
        {error && <StatusBanner type="error" message={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              className="cp-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">Password</label>
              <Link to="/forgot-password" className="text-xs text-indigo-400 hover:underline">Forgot password?</Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              className="cp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="cp-btn-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-300">Local Demo Credentials (Non-Production):</p>
          <p>Student: <code className="text-indigo-300">student@careerpilot.local</code> / <code className="text-indigo-300">Student123!</code></p>
          <p>Admin: <code className="text-indigo-300">admin@careerpilot.local</code> / <code className="text-indigo-300">ChangeMeAdmin123!</code></p>
        </div>

        <p className="text-center text-sm text-slate-400">
          New to CareerPilot AI?{' '}
          <Link to="/register" className="font-medium text-indigo-400 hover:underline">Create student account</Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    degree: 'B.Tech',
    branch: 'Computer Science & Engineering',
    graduationYear: 2027,
    cgpa: 8.0,
    preferredRole: 'Software Engineer',
    skillsText: 'JavaScript, React, SQL, Git',
    location: '',
    githubUrl: '',
    linkedinUrl: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const skills = form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        college: form.college,
        degree: form.degree,
        branch: form.branch,
        graduationYear: Number(form.graduationYear),
        cgpa: Number(form.cgpa),
        preferredRole: form.preferredRole,
        skills,
        location: form.location,
        githubUrl: form.githubUrl,
        linkedinUrl: form.linkedinUrl
      });
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
      <div className="cp-card w-full max-w-2xl p-7 space-y-6">
        <div className="text-center space-y-1">
          <Link to="/" className="font-display text-xl font-bold text-white">CareerPilot AI</Link>
          <h1 className="text-2xl font-bold text-white">Create Your Student Account</h1>
          <p className="text-xs text-slate-400">Public registration creates student accounts only. Administrators are provisioned separately.</p>
        </div>

        {error && <StatusBanner type="error" message={error} />}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Full Name *</label>
            <input required className="cp-input" value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="Aarav Sharma" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email *</label>
            <input required type="email" className="cp-input" value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="aarav@college.edu" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1">Password * (min 8 chars, letters + numbers)</label>
            <input required type="password" minLength={8} className="cp-input" value={form.password} onChange={(e) => setField('password', e.target.value)} placeholder="Create a strong password" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1">College / University *</label>
            <input required className="cp-input" value={form.college} onChange={(e) => setField('college', e.target.value)} placeholder="National Institute of Technology" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Degree *</label>
            <input required className="cp-input" value={form.degree} onChange={(e) => setField('degree', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Branch / Stream *</label>
            <input required className="cp-input" value={form.branch} onChange={(e) => setField('branch', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Graduation Year *</label>
            <input required type="number" min={2000} max={2035} className="cp-input" value={form.graduationYear} onChange={(e) => setField('graduationYear', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Current CGPA (0 - 10) *</label>
            <input required type="number" step="0.01" min={0} max={10} className="cp-input" value={form.cgpa} onChange={(e) => setField('cgpa', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Preferred Job Role *</label>
            <input required className="cp-input" value={form.preferredRole} onChange={(e) => setField('preferredRole', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Location (Optional)</label>
            <input className="cp-input" value={form.location} onChange={(e) => setField('location', e.target.value)} placeholder="Bengaluru, India" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1">Technical Skills (comma-separated)</label>
            <input className="cp-input" value={form.skillsText} onChange={(e) => setField('skillsText', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">GitHub URL (Optional)</label>
            <input className="cp-input" value={form.githubUrl} onChange={(e) => setField('githubUrl', e.target.value)} placeholder="https://github.com/username" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">LinkedIn URL (Optional)</label>
            <input className="cp-input" value={form.linkedinUrl} onChange={(e) => setField('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/username" />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={loading} className="cp-btn-primary w-full">
              {loading ? 'Creating Account...' : 'Create Student Account'}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-slate-400">
          Already registered? <Link to="/login" className="font-medium text-indigo-400 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setResult(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="cp-card w-full max-w-md p-7 space-y-5">
        <h1 className="text-xl font-bold text-white">Reset Password</h1>
        <p className="text-sm text-slate-400">Request a single-use, expiring password reset link.</p>
        {error && <StatusBanner type="error" message={error} />}
        {result && (
          <StatusBanner
            type={result.smtpConfigured ? 'success' : 'warning'}
            message={result.message}
          />
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required type="email" className="cp-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your registered email" />
          <button type="submit" disabled={loading} className="cp-btn-primary w-full">
            {loading ? 'Sending...' : 'Request Reset Link'}
          </button>
        </form>
        <p className="text-center text-xs text-slate-400">
          <Link to="/login" className="text-indigo-400 hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, password });
      setDone(res.data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="cp-card w-full max-w-md p-7 space-y-5">
        <h1 className="text-xl font-bold text-white">Choose a New Password</h1>
        {error && <StatusBanner type="error" message={error} />}
        {done && <StatusBanner type="success" message={done} />}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required className="cp-input" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset token" />
          <input required type="password" minLength={8} className="cp-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (letters + numbers)" />
          <button type="submit" disabled={loading} className="cp-btn-primary w-full">
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
        <p className="text-center text-xs text-slate-400">
          <Link to="/login" className="text-indigo-400 hover:underline">Go to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
