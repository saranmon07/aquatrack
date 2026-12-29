import { Clock, Droplets, RotateCcw } from 'lucide-react';
import Card from '../ui/Card';
import { formatMl, formatTime } from '../../utils/hydrationUtils';

/**
 * Displays recent water intake logs (newest first) with an undo latest button.
 */
export default function IntakeHistoryCard({ logs, onUndo }) {
  // Show the newest entries first without mutating the original array.
  const recentLogs = [...logs].reverse();

  return (
    <Card className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">
            Recent Water Intake
          </h2>
          <p className="text-xs text-ink-muted dark:text-slate-400">
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'} logged today
          </p>
        </div>

        <button
          type="button"
          onClick={onUndo}
          disabled={logs.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-100 bg-aqua-bg px-3 py-1.5 text-xs font-semibold text-aqua-dark aqua-transition hover:bg-aqua-light disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-700/60 dark:text-blue-200 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Undo
        </button>
      </div>

      {recentLogs.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-blue-200 py-10 text-center dark:border-slate-700">
          <Droplets className="h-8 w-8 text-aqua-primary/50" />
          <p className="mt-2 text-sm font-medium text-ink-main dark:text-slate-200">
            No water logged yet
          </p>
          <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
            Tap any quick add button to record your first drink.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5 max-h-72 overflow-y-auto pr-1 aqua-scrollbar">
          {recentLogs.map((entry, index) => (
            <li
              key={entry.id}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 aqua-transition ${
                index === 0
                  ? 'bg-aqua-light/70 border border-blue-200/70 dark:bg-aqua-primary/15 dark:border-aqua-primary/30'
                  : 'bg-aqua-bg dark:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-aqua-primary shadow-sm dark:bg-slate-800">
                  <Droplets className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-main dark:text-slate-100">
                    +{formatMl(entry.amountMl)}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-ink-muted dark:text-slate-400">
                    <Clock className="h-3 w-3" />
                    {formatTime(entry.timestamp)}
                  </p>
                </div>
              </div>

              {index === 0 && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-aqua-dark shadow-sm dark:bg-slate-800 dark:text-blue-300">
                  Latest
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
