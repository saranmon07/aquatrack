import { formatMl } from '../../utils/hydrationUtils';

/**
 * Clean SVG circular progress ring displaying daily hydration progress.
 */
export default function CircularProgress({ currentMl, goalMl, percent }) {
  const size = 212;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-aqua-light dark:text-slate-700"
        />
        {/* Active progress stroke */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={percent >= 100 ? '#1565C0' : '#2196F3'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>

      {/* Center readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-4xl font-bold tracking-tight text-ink-main dark:text-slate-100">
          {percent}%
        </span>
        <span className="mt-1 text-sm font-semibold text-aqua-dark dark:text-blue-300">
          {formatMl(currentMl)}
        </span>
        <span className="text-xs text-ink-muted dark:text-slate-400">
          of {formatMl(goalMl)}
        </span>
      </div>
    </div>
  );
}
