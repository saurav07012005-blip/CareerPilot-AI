import { useEffect, useState } from 'react';
import { Calendar, Columns3, History, List, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, ConfirmDialog, EmptyState, StatusBanner } from '../components/UI.jsx';

const STATUSES = [
  'Interested',
  'Applied',
  'Online Assessment',
  'Technical Interview',
  'HR Interview',
  'Selected',
  'Rejected'
];

export function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {}, upcomingInterviewsCount: 0 });
  const [view, setView] = useState('kanban'); // kanban | list | calendar
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: 'Applied',
    applicationDate: new Date().toISOString().slice(0, 10),
    interviewDate: '',
    deadlineDate: '',
    salary: '',
    applyUrl: '',
    notes: ''
  });
  const [historyItem, setHistoryItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');

  const loadApps = async () => {
    try {
      const qs = new URLSearchParams();
      if (search) qs.set('search', search);
      if (statusFilter) qs.set('status', statusFilter);
      const res = await api.get(`/applications?${qs.toString()}`);
      setApps(res.data.items || []);
      setStats(res.data.stats || { total: 0, byStatus: {}, upcomingInterviewsCount: 0 });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadApps();
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/applications', {
        ...form,
        applicationDate: form.applicationDate || null,
        interviewDate: form.interviewDate || null,
        deadlineDate: form.deadlineDate || null
      });
      setShowForm(false);
      setForm({
        company: '',
        role: '',
        status: 'Applied',
        applicationDate: new Date().toISOString().slice(0, 10),
        interviewDate: '',
        deadlineDate: '',
        salary: '',
        applyUrl: '',
        notes: ''
      });
      await loadApps();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (appId, nextStatus) => {
    try {
      await api.patch(`/applications/${appId}`, { status: nextStatus });
      await loadApps();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/applications/${deleteId}`);
      setDeleteId(null);
      await loadApps();
    } catch (err) {
      setError(err.message);
    }
  };

  const calendarEvents = apps
    .filter((a) => a.interviewDate || a.deadlineDate)
    .sort((a, b) => new Date(a.interviewDate || a.deadlineDate) - new Date(b.interviewDate || b.deadlineDate));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Application Tracker</h1>
          <p className="text-sm text-slate-400">
            Track opportunities across all 7 stages with Kanban, Calendar, and List views plus interview reminders.
          </p>
        </div>
        <button type="button" onClick={() => setShowForm(!showForm)} className="cp-btn-primary text-xs">
          <Plus className="h-4 w-4" /> Add Application
        </button>
      </div>

      {error && <StatusBanner type="error" message={error} />}

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div className="cp-card p-4">
          <p className="text-xs text-slate-400">Total Tracked</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="cp-card p-4">
          <p className="text-xs text-slate-400">Active Interviews</p>
          <p className="text-2xl font-bold text-indigo-400">
            {(stats.byStatus?.['Technical Interview'] || 0) + (stats.byStatus?.['HR Interview'] || 0)}
          </p>
        </div>
        <div className="cp-card p-4">
          <p className="text-xs text-slate-400">Selected</p>
          <p className="text-2xl font-bold text-emerald-400">{stats.byStatus?.Selected || 0}</p>
        </div>
        <div className="cp-card p-4">
          <p className="text-xs text-slate-400">Upcoming Dates</p>
          <p className="text-2xl font-bold text-amber-400">{stats.upcomingInterviewsCount || 0}</p>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="cp-card p-6 space-y-4 border-indigo-500/30">
          <h2 className="font-display text-base font-bold text-white">New Application Record</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input required className="cp-input" placeholder="Company *" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <input required className="cp-input" placeholder="Role *" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <select className="cp-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Application Date</label>
              <input type="date" className="cp-input" value={form.applicationDate} onChange={(e) => setForm({ ...form, applicationDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Interview Date & Time</label>
              <input type="datetime-local" className="cp-input" value={form.interviewDate} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Deadline Date</label>
              <input type="date" className="cp-input" value={form.deadlineDate} onChange={(e) => setForm({ ...form, deadlineDate: e.target.value })} />
            </div>
            <input className="cp-input" placeholder="Compensation / CTC (optional)" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
            <input className="cp-input sm:col-span-2" placeholder="Job Link (optional)" value={form.applyUrl} onChange={(e) => setForm({ ...form, applyUrl: e.target.value })} />
          </div>
          <textarea rows={2} className="cp-input" placeholder="Notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex gap-2">
            <button type="submit" className="cp-btn-primary text-xs">Save Application</button>
            <button type="button" onClick={() => setShowForm(false)} className="cp-btn-secondary text-xs">Cancel</button>
          </div>
        </form>
      )}

      {/* Search & View Switcher */}
      <div className="cp-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex gap-1.5">
            <input className="cp-input py-1.5 text-xs w-52" placeholder="Search company or role..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="button" onClick={loadApps} className="cp-btn-secondary py-1.5 px-3 text-xs"><Search className="h-3.5 w-3.5" /></button>
          </div>
          <select className="cp-input py-1.5 text-xs w-44" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="flex rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button type="button" onClick={() => setView('kanban')} className={`px-3 py-1 rounded-lg text-xs flex items-center gap-1 ${view === 'kanban' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
            <Columns3 className="h-3.5 w-3.5" /> Kanban
          </button>
          <button type="button" onClick={() => setView('list')} className={`px-3 py-1 rounded-lg text-xs flex items-center gap-1 ${view === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button type="button" onClick={() => setView('calendar')} className={`px-3 py-1 rounded-lg text-xs flex items-center gap-1 ${view === 'calendar' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
            <Calendar className="h-3.5 w-3.5" /> Calendar
          </button>
        </div>
      </div>

      {/* Views */}
      {apps.length === 0 ? (
        <EmptyState icon={Columns3} title="No job applications tracked" description="Click 'Add Application' above or save a job from the Jobs page." />
      ) : view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((colStatus) => {
            const colItems = apps.filter((a) => a.status === colStatus);
            return (
              <div key={colStatus} className="min-w-[260px] flex-1 cp-card p-3 space-y-3 bg-slate-900/50">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-200">{colStatus}</span>
                  <Badge tone="slate">{colItems.length}</Badge>
                </div>
                <div className="space-y-2.5">
                  {colItems.map((app) => (
                    <div key={app._id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">{app.company}</p>
                          <p className="text-xs text-indigo-300">{app.role}</p>
                        </div>
                        <button type="button" onClick={() => setDeleteId(app._id)} className="text-slate-500 hover:text-rose-400">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {app.interviewDate && (
                        <p className="text-[11px] text-amber-300">Interview: {new Date(app.interviewDate).toLocaleString()}</p>
                      )}
                      <select
                        className="cp-input py-1 text-[11px]"
                        value={app.status}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button type="button" onClick={() => setHistoryItem(app)} className="text-[11px] text-slate-400 hover:text-indigo-300 flex items-center gap-1">
                        <History className="h-3 w-3" /> History ({app.statusHistory?.length || 0})
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === 'list' ? (
        <div className="cp-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="p-4">Company</th>
                <th className="p-4">Role</th>
                <th className="p-4">Stage</th>
                <th className="p-4">Interview Date</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {apps.map((app) => (
                <tr key={app._id}>
                  <td className="p-4 font-medium text-white">{app.company}</td>
                  <td className="p-4 text-slate-300">{app.role}</td>
                  <td className="p-4">
                    <select className="cp-input py-1 text-xs w-44" value={app.status} onChange={(e) => handleStatusChange(app._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="p-4 text-xs text-slate-400">{app.interviewDate ? new Date(app.interviewDate).toLocaleString() : '—'}</td>
                  <td className="p-4 flex gap-2">
                    <button type="button" onClick={() => setHistoryItem(app)} className="cp-btn-secondary py-1 px-2 text-xs">History</button>
                    <button type="button" onClick={() => setDeleteId(app._id)} className="cp-btn-danger py-1 px-2 text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="cp-card p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">Upcoming Interviews & Deadlines Calendar</h2>
          {calendarEvents.length === 0 ? (
            <p className="text-sm text-slate-400">No interview or deadline dates saved yet.</p>
          ) : (
            <div className="space-y-2.5">
              {calendarEvents.map((ev) => (
                <div key={ev._id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white text-sm">{ev.company} — {ev.role}</p>
                    <p className="text-xs text-slate-400">Stage: {ev.status}</p>
                  </div>
                  <div className="text-right text-xs">
                    {ev.interviewDate && <p className="text-amber-300">Interview: {new Date(ev.interviewDate).toLocaleString()}</p>}
                    {ev.deadlineDate && <p className="text-indigo-300">Deadline: {new Date(ev.deadlineDate).toLocaleDateString()}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Status History Modal */}
      {historyItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="cp-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-white">{historyItem.company} — Status History</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {(historyItem.statusHistory || []).map((h, i) => (
                <div key={i} className="rounded-lg bg-slate-950 p-3 text-xs space-y-0.5">
                  <p className="font-semibold text-indigo-300">
                    {h.fromStatus ? `${h.fromStatus} → ${h.toStatus}` : `Created as ${h.toStatus}`}
                  </p>
                  <p className="text-slate-400">{new Date(h.changedAt).toLocaleString()}</p>
                  {h.note && <p className="text-slate-500">{h.note}</p>}
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setHistoryItem(null)} className="cp-btn-secondary w-full text-xs">Close</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Application Record"
        description="Are you sure you want to remove this tracked application?"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
