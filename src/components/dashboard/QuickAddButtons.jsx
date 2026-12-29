import { Plus, RotateCcw } from 'lucide-react';
import { QUICK_ADD_OPTIONS } from '../../data/sampleData';

/**
 * Quick water intake buttons (+100, +200, +250, +500 ml) plus undo control.
 */
export default function QuickAddButtons({ onAdd, onUndo, canUndo }) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {QUICK_ADD_OPTIONS.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => onAdd(amount)}
            className="group flex flex-col items-center justify-center gap-1 rounded-xl border border-blue-100 bg-aqua-bg px-3 py-3.5 text-aqua-dark aqua-transition hover:border-aqua-primary hover:bg-aqua-primary hover:text-white hover:shadow-soft active:scale-[0.98] dark:border-slate-700 dark:bg-slate-700/60 dark:text-blue-200 dark:hover:bg-aqua-primary dark:hover:text-white"
          >
            <span className="flex items-center gap-1 text-base font-bold">
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              {amount}
            </span>
            <span className="text-xs font-medium opacity-80">ml</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-ink-muted aqua-transition hover:bg-aqua-light hover:text-aqua-dark disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Undo last intake
        </button>
      </div>
    </div>
  );
}
