import { Sprout, Sparkles } from 'lucide-react';
import Card from '../ui/Card';

/**
 * Custom minimal SVG plant illustration that grows across 6 stages (0–5)
 * as the user logs more water toward their daily goal.
 */
function PlantIllustration({ level }) {
  return (
    <svg
      viewBox="0 0 180 175"
      className="h-44 w-44 mx-auto"
      role="img"
      aria-label={`Virtual plant growth stage ${level} of 5`}
    >
      {/* Subtle sky halo behind the plant */}
      <circle cx="90" cy="78" r="56" className="fill-aqua-light/70 dark:fill-slate-700/60" />

      {/* Decorative water droplets at high hydration */}
      {level >= 4 && (
        <>
          <circle cx="48" cy="52" r="3" className="fill-aqua-primary/50" />
          <circle cx="133" cy="46" r="2.5" className="fill-aqua-primary/50" />
        </>
      )}

      {/* Animated plant body anchored at the top of the soil */}
      <g className={level >= 1 ? 'plant-sway' : ''}>
        {/* Stage 0: Seed sitting in soil */}
        {level === 0 && (
          <ellipse cx="90" cy="119" rx="9" ry="5.5" fill="#A16207" />
        )}

        {/* Stage 1+: Main stem */}
        {level >= 1 && (
          <path
            d={
              level === 1
                ? 'M90 120 Q90 108 90 102'
                : level === 2
                  ? 'M90 120 Q88 99 90 82'
                  : level === 3
                    ? 'M90 120 Q86 92 90 66'
                    : 'M90 120 Q85 88 90 50'
            }
            fill="none"
            stroke="#2E7D32"
            strokeWidth={level >= 3 ? '5' : '4'}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        )}

        {/* Stage 1: Tiny sprout leaves */}
        {level === 1 && (
          <>
            <path d="M90 104 Q77 95 75 104 Q82 110 90 104Z" fill="#66BB6A" />
            <path d="M90 104 Q103 95 105 104 Q98 110 90 104Z" fill="#4CAF50" />
          </>
        )}

        {/* Stage 2+: Lower leaves */}
        {level >= 2 && (
          <>
            <path d="M89 102 Q66 90 60 104 Q74 114 89 102Z" fill="#4CAF50" />
            <path d="M91 96 Q114 84 120 98 Q106 108 91 96Z" fill="#66BB6A" />
          </>
        )}

        {/* Stage 3+: Mid canopy leaves */}
        {level >= 3 && (
          <>
            <path d="M89 80 Q62 66 57 82 Q73 92 89 80Z" fill="#388E3C" />
            <path d="M91 74 Q118 60 123 76 Q107 86 91 74Z" fill="#43A047" />
          </>
        )}

        {/* Stage 4: Forming flower bud */}
        {level === 4 && (
          <g>
            <path d="M89 58 Q74 44 70 57 Q80 65 89 58Z" fill="#66BB6A" />
            <path d="M91 58 Q106 44 110 57 Q100 65 91 58Z" fill="#4CAF50" />
            <ellipse cx="90" cy="46" rx="8" ry="11" fill="#2196F3" />
            <path d="M83 50 Q90 60 97 50 Q90 54 83 50Z" fill="#2E7D32" />
          </g>
        )}

        {/* Stage 5: Full bloom! */}
        {level >= 5 && (
          <g>
            <path d="M89 60 Q72 44 68 58 Q80 66 89 60Z" fill="#66BB6A" />
            <path d="M91 60 Q108 44 112 58 Q100 66 91 60Z" fill="#4CAF50" />
            {/* Blue-and-gold AquaTrack blossom */}
            <circle cx="90" cy="34" r="10" fill="#64B5F6" />
            <circle cx="77" cy="44" r="10" fill="#2196F3" />
            <circle cx="103" cy="44" r="10" fill="#2196F3" />
            <circle cx="82" cy="56" r="9.5" fill="#1E88E5" />
            <circle cx="98" cy="56" r="9.5" fill="#1E88E5" />
            <circle cx="90" cy="46" r="8" fill="#FDE047" />
          </g>
        )}
      </g>

      {/* Terracotta / Ceramic plant pot (blue-accented clean look) */}
      <ellipse cx="90" cy="121" rx="34" ry="7" fill="#5D4037" />
      <rect x="52" y="119" width="76" height="10" rx="5" fill="#2196F3" />
      <path d="M58 129 H122 L114 162 Q113 166 108 166 H72 Q67 166 66 162 Z" fill="#1565C0" />
      <path d="M63 134 H117 L115 141 H65 Z" fill="#1E88E5" opacity="0.5" />
    </svg>
  );
}

/**
 * Virtual plant growth card displayed on the Dashboard.
 */
export default function VirtualPlantCard({ plantStage, progressPercent }) {
  return (
    <Card className="flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-ink-main dark:text-slate-100 flex items-center gap-2">
            <Sprout className="h-5 w-5 text-emerald-500" />
            Virtual Plant
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
            Grows as you drink water today
          </p>
        </div>
        <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-aqua-light px-2.5 py-1 text-xs font-semibold text-aqua-dark dark:bg-aqua-primary/20 dark:text-blue-300">
          {plantStage.level === 5 && <Sparkles className="h-3.5 w-3.5" />}
          Stage {plantStage.level}/5
        </span>
      </div>

      <div className="my-3 flex flex-col items-center">
        <PlantIllustration level={plantStage.level} />
        <h3 className="mt-1 text-lg font-bold text-ink-main dark:text-slate-100">
          {plantStage.name}
        </h3>
        <p className="mt-1 max-w-xs text-center text-sm text-ink-muted dark:text-slate-400">
          {plantStage.message}
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-medium text-ink-muted dark:text-slate-400 mb-1.5">
          <span>Hydration mood: {plantStage.mood}</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-aqua-light dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
