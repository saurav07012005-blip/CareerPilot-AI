import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Code2,
  FileCheck2,
  FileEdit,
  FolderKanban,
  Mic,
  ShieldCheck,
  Sparkles,
  Target
} from 'lucide-react';
import { Badge } from '../components/UI.jsx';

const FEATURES = [
  { icon: FileCheck2, title: 'Deterministic + AI Resume Analyzer', desc: '100-point transparent ATS compatibility rubric with fresher fairness, Gemini review, and downloadable PDF reports.' },
  { icon: FileEdit, title: 'Multi-Version Resume Builder', desc: 'Create and tailor multiple resume versions across 5 ATS-ready templates with live preview and text-selectable PDF export.' },
  { icon: Target, title: 'Job Description Matching', desc: 'Paste or upload any JD to compare required skills, missing evidence, and reviewable section optimizations.' },
  { icon: Mic, title: 'AI Mock Interviews', desc: 'Timed role-specific technical, HR, and behavioral rounds evaluated on accuracy, clarity, and completeness.' },
  { icon: Code2, title: 'Coding & Aptitude Practice', desc: 'Curated DSA problems with Judge0 sandbox execution support and timed Quantitative, Logical & Verbal quizzes.' },
  { icon: FolderKanban, title: 'Skill Roadmap & Tracker', desc: 'Gap-driven phased learning plans paired with a 7-stage Kanban, calendar, and list application tracker.' }
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Assess', desc: 'Upload your resume or build one from scratch to establish an honest ATS & skill baseline.' },
  { step: '02', title: 'Identify Gaps', desc: 'Compare your profile against target job descriptions and curated role frameworks.' },
  { step: '03', title: 'Learn & Practice', desc: 'Follow phased learning tasks, timed mock interviews, aptitude tests, and coding challenges.' },
  { step: '04', title: 'Apply & Track', desc: 'Organize applications, interview dates, and reminders in one private workspace.' }
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Ananya R. (Demo Student Story)',
    role: 'B.Tech CSE, Class of 2026',
    quote: 'Seeing the 11-criterion rubric separate formatting issues from missing role keywords made it obvious what to fix before campus placements.'
  },
  {
    name: 'Karthik M. (Demo Student Story)',
    role: 'B.Tech IT, Class of 2026',
    quote: 'Keeping my resume versions, coding streak, aptitude accuracy, and interview dates in one place replaced four separate spreadsheets.'
  }
];

const FAQS = [
  {
    q: 'Is the ATS score an official employer ATS score?',
    a: 'No. CareerPilot AI computes an educational compatibility estimate using deterministic structural checks and optional Gemini AI review. It cannot guarantee shortlisting.'
  },
  {
    q: 'Will the AI invent skills, metrics, or work experience on my resume?',
    a: 'No. Prompts and schema validators enforce factual preservation—missing metrics are suggested conditionally and require your review before saving.'
  },
  {
    q: 'What happens if optional integrations like Judge0 or SMTP are not configured?',
    a: 'All core workflows remain usable. Unconfigured providers display an honest disabled/unavailable status without fake execution or false email delivery.'
  }
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white">
              CP
            </span>
            <span>CareerPilot <span className="text-indigo-400">AI</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
            <a href="#faq" className="hover:text-white transition">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="cp-btn-secondary py-2 px-3.5 text-xs sm:text-sm">
              Sign In
            </Link>
            <Link to="/register" className="cp-btn-primary py-2 px-4 text-xs sm:text-sm">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/25 via-slate-950 to-slate-950" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <Badge tone="indigo">Smart Career & Placement Preparation Platform</Badge>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
                Your AI-Powered Career Growth Partner
              </h1>
              <p className="max-w-xl text-base text-slate-300 sm:text-lg leading-relaxed">
                Unify resume ATS scoring, role-specific job matching, multi-version resume creation, mock interviews, coding and aptitude practice, and application tracking—built with transparent AI guardrails.
              </p>
              <div className="flex flex-wrap gap-3.5">
                <Link to="/register" className="cp-btn-primary px-6 py-3 text-sm">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#features" className="cp-btn-secondary px-6 py-3 text-sm">
                  Explore Features
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Private user-scoped data</span>
                <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-indigo-400" /> Deterministic 100-pt rubric</span>
                <span className="flex items-center gap-1.5"><Bot className="h-4 w-4 text-blue-400" /> Truthful Gemini AI</span>
              </div>
            </div>

            {/* Dashboard Preview Card */}
            <div className="cp-card p-6 border-indigo-500/20 bg-slate-900/90 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">Sample Workspace Preview</p>
                  <p className="font-display text-lg font-bold text-white">Student Placement Readiness</p>
                </div>
                <Badge tone="emerald">Interactive Platform</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs text-slate-400">Estimated ATS Score</p>
                  <p className="mt-1 text-2xl font-bold text-indigo-400">82 / 100</p>
                  <p className="mt-1 text-[11px] text-slate-500">11-criterion rubric</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs text-slate-400">Mock Interview Avg</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-400">78%</p>
                  <p className="mt-1 text-[11px] text-slate-500">Technical + Behavioral</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs text-slate-400">Aptitude Accuracy</p>
                  <p className="mt-1 text-2xl font-bold text-blue-400">84%</p>
                  <p className="mt-1 text-[11px] text-slate-500">Quant • Logical • Verbal</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs text-slate-400">Roadmap Progress</p>
                  <p className="mt-1 text-2xl font-bold text-amber-400">68%</p>
                  <p className="mt-1 text-[11px] text-slate-500">Phased skill tasks</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                * Illustrative preview only. Inside the app, all charts and metrics are calculated strictly from your persisted records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <Badge tone="blue">Unified Platform</Badge>
          <h2 className="font-display text-3xl font-bold text-white">Everything needed for campus & off-campus placements</h2>
          <p className="text-sm text-slate-400">Replace disconnected spreadsheets, static checklists, and generic feedback with one integrated workflow.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="cp-card p-6 space-y-3 hover:border-indigo-500/40 transition">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-white">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-900 bg-slate-900/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <Badge tone="indigo">Central Product Loop</Badge>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">How CareerPilot AI Works</h2>
            </div>
            <p className="text-sm text-slate-400">Assess → Identify gaps → Learn & practice → Apply → Review progress</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((w) => (
              <div key={w.step} className="cp-card p-5 space-y-2">
                <span className="font-mono text-xs font-bold text-indigo-400">STEP {w.step}</span>
                <h3 className="font-display text-lg font-bold text-white">{w.title}</h3>
                <p className="text-sm text-slate-400">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clearly Labelled Demo Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-display text-2xl font-bold text-white">Student Stories</h2>
          <Badge tone="amber">Demo Illustrative Testimonials</Badge>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {DEMO_TESTIMONIALS.map((t) => (
            <div key={t.name} className="cp-card p-6 space-y-3">
              <p className="text-sm text-slate-300 italic">"{t.quote}"</p>
              <div className="pt-2 border-t border-slate-800">
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-900 bg-slate-900/25">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 space-y-6">
          <h2 className="font-display text-2xl font-bold text-white text-center">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <div key={item.q} className="cp-card p-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-white">{item.q}</h3>
                <p className="text-sm text-slate-400">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>CareerPilot AI — Smart Career & Placement Preparation Platform (B.Tech Major Project)</p>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-slate-300">Sign In</Link>
            <Link to="/register" className="hover:text-slate-300">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
