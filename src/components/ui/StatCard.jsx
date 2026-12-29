import Card from './Card';

/**
 * Compact metric summary card used across Dashboard and Statistics.
 */
export default function StatCard({ icon: Icon, label, value, helper, iconBgClass = 'bg-aqua-light text-aqua-primary' }) {
  return (
    <Card className="flex items-start gap-3.5 p-4 aqua-transition hover:shadow-soft">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBgClass} dark:bg-slate-700`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-muted dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 truncate text-xl font-bold text-ink-main dark:text-slate-100">{value}</p>
        {helper && (
          <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">{helper}</p>
        )}
      </div>
    </Card>
  );
}
