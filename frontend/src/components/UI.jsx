import { AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 text-slate-300" role="status" aria-live="polite">
      <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="cp-card p-5 animate-pulse space-y-3">
      <div className="h-4 w-1/3 rounded bg-slate-800" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div key={idx} className="h-3 w-full rounded bg-slate-800/80" />
      ))}
    </div>
  );
}

export function StatusBanner({ type = 'info', title, message, children }) {
  const styles = {
    info: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-200',
    success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    warning: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
    error: 'border-rose-500/30 bg-rose-500/10 text-rose-200'
  };
  const Icon = type === 'success' ? CheckCircle2 : type === 'warning' || type === 'error' ? AlertTriangle : Info;

  return (
    <div className={`rounded-xl border p-4 text-sm ${styles[type] || styles.info}`} role="alert">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="space-y-1 flex-1">
          {title && <p className="font-semibold">{title}</p>}
          {message && <p className="opacity-90">{message}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

export function Badge({ children, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-800 text-slate-300 border-slate-700',
    indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    blue: 'bg-blue-500/15 text-blue-300 border-blue-500/30'
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.slate}`}>
      {children}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="cp-card flex flex-col items-center justify-center p-10 text-center">
      {Icon && (
        <div className="mb-4 rounded-2xl border border-slate-800 bg-slate-950 p-3.5 text-indigo-400">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="cp-card w-full max-w-md p-6 space-y-4">
        <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
        <p className="text-sm text-slate-300">{description}</p>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} className="cp-btn-secondary" disabled={loading}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="cp-btn-danger" disabled={loading}>
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
