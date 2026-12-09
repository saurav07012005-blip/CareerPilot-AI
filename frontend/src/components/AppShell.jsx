import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  Briefcase,
  BrainCircuit,
  Code2,
  Compass,
  FileCheck2,
  FileEdit,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

const STUDENT_NAV = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/resumes/analyzer', label: 'Resume Analyzer', icon: FileCheck2 },
  { to: '/app/resumes/history', label: 'Resume History', icon: Compass },
  { to: '/app/resume-builder', label: 'Resume Builder', icon: FileEdit },
  { to: '/app/job-matching', label: 'Job Matching', icon: Target },
  { to: '/app/jobs', label: 'Jobs & Listings', icon: Briefcase },
  { to: '/app/interviews', label: 'AI Mock Interview', icon: Mic },
  { to: '/app/coding', label: 'Coding Practice', icon: Code2 },
  { to: '/app/aptitude', label: 'Aptitude Practice', icon: BrainCircuit },
  { to: '/app/skills', label: 'Skill Gap & Roadmap', icon: Sparkles },
  { to: '/app/applications', label: 'Application Tracker', icon: FolderKanban },
  { to: '/app/assistant', label: 'Career Assistant', icon: Bot },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/settings', label: 'Profile & Settings', icon: Settings }
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [quickSearch, setQuickSearch] = useState('');

  useEffect(() => {
    api
      .get('/notifications?limit=1')
      .then((res) => setUnreadCount(res.data?.unreadCount || 0))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    navigate(`/app/jobs?search=${encodeURIComponent(quickSearch.trim())}`);
    setQuickSearch('');
  };

  const navItems =
    user?.role === 'admin'
      ? [{ to: '/admin', label: 'Admin Portal', icon: ShieldCheck }, ...STUDENT_NAV]
      : STUDENT_NAV;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-slate-800/80 bg-slate-900/95 backdrop-blur-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <Link to="/app/dashboard" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow">
              CP
            </span>
            <span>CareerPilot <span className="text-indigo-400">AI</span></span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/app/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-950/60 p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-100">{user?.name}</p>
              <p className="truncate text-xs text-slate-400">{user?.preferredRole || user?.role}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="cp-btn-secondary w-full text-xs py-2">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-slate-950/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-800 p-2 text-slate-300 hover:bg-slate-900 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form onSubmit={handleSearchSubmit} className="relative hidden sm:block w-72">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search jobs & skills..."
                className="cp-input pl-9 py-1.5 text-xs"
              />
            </form>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === 'admin' && (
              <Link to="/admin" className="cp-btn-secondary py-1.5 px-3 text-xs border-indigo-500/40 text-indigo-300">
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
            <Link
              to="/app/notifications"
              className="relative rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-slate-700"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <Link to="/app/settings" className="cp-btn-secondary py-1.5 px-3 text-xs">
              Settings
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
