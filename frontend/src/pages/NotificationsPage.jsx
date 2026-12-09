import { useEffect, useState } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import { api } from '../api/client.js';
import { Badge, EmptyState, StatusBanner } from '../components/UI.jsx';

export function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await api.get('/notifications?limit=40');
      setItems(res.data.items || []);
      setUnreadCount(res.data.unreadCount || 0);
      setSmtpConfigured(Boolean(res.data.smtpConfigured));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkAll = async () => {
    try {
      await api.post('/notifications/read-all', {});
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSyncReminders = async () => {
    setMsg('');
    try {
      const res = await api.post('/notifications/sync-reminders', {});
      setMsg(`Synced reminders: ${res.data.syncedCount} new reminder(s) generated.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Notifications & Reminders</h1>
          <p className="text-sm text-slate-400">
            Unread: <span className="text-indigo-400 font-semibold">{unreadCount}</span> • SMTP Email:{' '}
            <span className={smtpConfigured ? 'text-emerald-400' : 'text-amber-300'}>
              {smtpConfigured ? 'Configured' : 'Not Configured (In-App Only)'}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={handleSyncReminders} className="cp-btn-secondary text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Sync Reminders
          </button>
          <button type="button" onClick={handleMarkAll} disabled={unreadCount === 0} className="cp-btn-primary text-xs">
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </button>
        </div>
      </div>

      {msg && <StatusBanner type="success" message={msg} />}
      {error && <StatusBanner type="error" message={error} />}

      {items.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications yet" description="Reminders for upcoming interviews, deadlines, and roadmap goals will appear here." />
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n._id}
              className={`cp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !n.readAt ? 'border-indigo-500/40 bg-indigo-500/5' : 'opacity-80'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone={!n.readAt ? 'indigo' : 'slate'}>{n.type.replace('_', ' ')}</Badge>
                  {n.emailDelivery?.status && n.emailDelivery.status !== 'not_requested' && (
                    <Badge tone={n.emailDelivery.status === 'sent' ? 'emerald' : 'slate'}>
                      Email: {n.emailDelivery.status}
                    </Badge>
                  )}
                  <span className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm font-semibold text-white">{n.title}</p>
                <p className="text-xs text-slate-300">{n.body}</p>
              </div>
              {!n.readAt && (
                <button type="button" onClick={() => handleMarkRead(n._id)} className="cp-btn-secondary py-1.5 px-3 text-xs shrink-0">
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
