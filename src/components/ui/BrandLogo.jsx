import { Droplets } from 'lucide-react';

/**
 * Reusable AquaTrack brand mark and title.
 */
export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aqua-primary text-white shadow-sm">
        <Droplets className="h-5 w-5" strokeWidth={2.2} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-lg font-bold tracking-tight text-ink-main dark:text-slate-100">
            Aqua<span className="text-aqua-primary">Track</span>
          </span>
          <span className="block text-[11px] font-medium text-ink-muted dark:text-slate-400">
            Hydration Companion
          </span>
        </div>
      )}
    </div>
  );
}
