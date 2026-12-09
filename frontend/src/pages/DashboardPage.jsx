import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Code2,
  FileCheck2,
  FolderKanban,
  Mic,
  Sparkles
} from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, EmptyState, SkeletonCard, StatusBanner } from '../components/UI.jsx';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error) return <StatusBanner type="error" title="Could not load dashboard" message={error} />;

  const { greeting, profileCompletion, summary, setupChecklist, upcomingEvents, recentActivity, recommendations, charts } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{greeting}</h1>
          <p className="text-sm text-slate-400">
            Profile completion: <span className="font-semibold text-indigo-400">{profileCompletion.percentage}%</span> ({profileCompletion.completedCount}/{profileCompletion.totalCount} fields)
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/app/resumes/analyzer" className="cp-btn-primary text-xs py-2">
            <FileCheck2 className="h-4 w-4" /> Analyze Resume
          </Link>
          <Link to="/app/interviews" className="cp-btn-secondary text-xs py-2">
            <Mic className="h-4 w-4" /> Mock Interview
          </Link>
        </div>
      </div>

      {/* KPI Grid (Real data or clear 'No data yet') */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cp-card p-5">
          <p className="text-xs text-slate-400">Latest Estimated ATS Score</p>
          <p className="mt-2 text-3xl font-bold text-indigo-400">
            {summary.latestResumeScore !== null ? `${summary.latestResumeScore}/100` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">{summary.analysesCount} analyses • {summary.resumeVersionsCount} builder versions</p>
        </div>
        <div className="cp-card p-5">
          <p className="text-xs text-slate-400">Mock Interview Avg</p>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {summary.averageInterviewScore !== null ? `${summary.averageInterviewScore}/100` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">{summary.completedInterviewsCount} completed sessions</p>
        </div>
        <div className="cp-card p-5">
          <p className="text-xs text-slate-400">Coding & Aptitude</p>
          <p className="mt-2 text-3xl font-bold text-blue-400">
            {summary.codingSolvedCount} solved
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.completedQuizzesCount} quizzes ({summary.averageQuizAccuracy !== null ? `${summary.averageQuizAccuracy}% avg` : 'no quizzes yet'})
          </p>
        </div>
        <div className="cp-card p-5">
          <p className="text-xs text-slate-400">Applications & Roadmap</p>
          <p className="mt-2 text-3xl font-bold text-amber-400">{summary.totalApplicationsCount} apps</p>
          <p className="mt-1 text-xs text-slate-500">
            Roadmap: {summary.roadmapCompletionPercentage !== null ? `${summary.roadmapCompletionPercentage}% done` : 'Not started'}
          </p>
        </div>
      </div>

      {/* Setup Checklist + Recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cp-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Setup Checklist</h2>
            <Badge tone="indigo">Onboarding</Badge>
          </div>
          <div className="space-y-2.5">
            {setupChecklist.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 text-sm hover:border-indigo-500/40 transition"
              >
                <span className="flex items-center gap-2.5">
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-500" />
                  )}
                  <span className={item.done ? 'text-slate-400 line-through' : 'text-slate-200'}>{item.label}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </Link>
            ))}
          </div>
        </div>

        <div className="cp-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Next Recommended Actions</h2>
            <Sparkles className="h-4 w-4 text-indigo-400" />
          </div>
          {recommendations.length === 0 ? (
            <p className="text-sm text-slate-400">Great momentum! Continue practicing coding, aptitude, or tracking applications.</p>
          ) : (
            <div className="space-y-3">
              {recommendations.map((rec) => (
                <Link
                  key={rec.title}
                  to={rec.path}
                  className="block rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 hover:border-indigo-500/40 transition"
                >
                  <p className="text-sm font-semibold text-white">{rec.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{rec.description}</p>
                </Link>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5" /> Upcoming Interviews & Deadlines
            </h3>
            {upcomingEvents.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming interview or deadline dates saved in the next 14 days.</p>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between text-xs rounded-lg bg-slate-950/60 px-3 py-2">
                    <span className="font-medium text-slate-200">{ev.company} — {ev.role}</span>
                    <span className="text-indigo-400">
                      {new Date(ev.interviewDate || ev.deadlineDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts derived strictly from persisted user records */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cp-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Resume ATS Score History</h2>
          {charts.resumeScoreHistory.length === 0 ? (
            <EmptyState
              icon={FileCheck2}
              title="No resume analyses yet"
              description="Upload a PDF or DOCX resume to compute your reproducible ATS breakdown and track score progress over time."
              action={<Link to="/app/resumes/analyzer" className="cp-btn-primary text-xs">Analyze First Resume</Link>}
            />
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.resumeScoreHistory}>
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
          <h2 className="font-display text-base font-bold text-white">Application Pipeline Funnel</h2>
          {summary.totalApplicationsCount === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No applications tracked yet"
              description="Add applications in the Kanban tracker to monitor stages, interview dates, and conversion metrics."
              action={<Link to="/app/applications" className="cp-btn-primary text-xs">Open Application Tracker</Link>}
            />
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.applicationFunnel}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="status" stroke="#94A3B8" fontSize={10} interval={0} angle={-18} textAnchor="end" height={50} />
                  <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem' }} />
                  <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Interview Performance Chart */}
      <div className="cp-card p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-white">Mock Interview Score Trend</h2>
        {charts.interviewScoreHistory.length === 0 ? (
          <EmptyState
            icon={Mic}
            title="No completed mock interviews yet"
            description="Complete a technical, HR, or behavioral mock interview to track your score progression over time."
            action={<Link to="/app/interviews" className="cp-btn-primary text-xs">Start Mock Interview</Link>}
          />
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.interviewScoreHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem' }} />
                <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="cp-card p-5 space-y-3">
        <h2 className="font-display text-base font-bold text-white">Recent Activity</h2>
        {recentActivity.length === 0 ? (
          <p className="text-sm text-slate-400">Your recent analyses, quizzes, mock interviews, and application updates will appear here.</p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {recentActivity.map((act, idx) => (
              <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-slate-200">{act.title}</span>
                <span className="text-xs text-slate-500">{new Date(act.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
