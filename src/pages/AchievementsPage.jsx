import {
  Droplets,
  Target,
  Flame,
  CalendarCheck,
  Trophy,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import Card from '../components/ui/Card';
import { useHydration } from '../context/HydrationContext';

const ICON_MAP = {
  Droplets,
  Target,
  Flame,
  CalendarCheck,
  Trophy,
};

/**
 * Achievements gallery showing locked and unlocked hydration milestones.
 */
export default function AchievementsPage() {
  const { metrics } = useHydration();
  const totalCount = metrics.achievements.length;
  const completionPct = Math.round((metrics.unlockedCount / totalCount) * 100);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-main sm:text-3xl dark:text-slate-100">
            Achievements
          </h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
            Earn badges by hitting your goals and building healthy hydration habits.
          </p>
        </div>

        <div className="rounded-xl bg-white px-4 py-2.5 shadow-card border border-blue-100/70 dark:border-slate-700 dark:bg-slate-800">
          <p className="text-xs font-medium text-ink-muted dark:text-slate-400">Unlocked</p>
          <p className="text-lg font-bold text-aqua-dark dark:text-blue-300">
            {metrics.unlockedCount} / {totalCount} ({completionPct}%)
          </p>
        </div>
      </div>

      {/* Achievement progress bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between text-xs font-medium text-ink-muted dark:text-slate-400 mb-2">
          <span>Milestone Progress</span>
          <span>{metrics.unlockedCount} of {totalCount} earned</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-aqua-light dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-aqua-primary transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </Card>

      {/* Cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.achievements.map((achievement) => {
          const IconComponent = ICON_MAP[achievement.icon] || Trophy;
          const isUnlocked = achievement.unlocked;

          return (
            <Card
              key={achievement.id}
              className={`relative flex flex-col justify-between p-5 aqua-transition ${
                isUnlocked
                  ? 'border-blue-200 hover:shadow-soft dark:border-aqua-primary/40'
                  : 'opacity-80 bg-slate-50/70 dark:bg-slate-800/60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                      isUnlocked
                        ? 'bg-aqua-primary text-white shadow-sm'
                        : 'bg-slate-200/80 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
                    }`}
                  >
                    <IconComponent className="h-6 w-6" />
                  </div>

                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                      <Lock className="h-3.5 w-3.5" />
                      Locked
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-base font-bold text-ink-main dark:text-slate-100">
                  {achievement.title}
                </h2>
                <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
                  {achievement.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-blue-50 dark:border-slate-700 flex items-center justify-between text-xs">
                <span className="text-ink-muted dark:text-slate-400">
                  {achievement.requirementText}
                </span>
                <span
                  className={`font-semibold ${
                    isUnlocked
                      ? 'text-aqua-dark dark:text-blue-300'
                      : 'text-ink-muted dark:text-slate-400'
                  }`}
                >
                  {achievement.progressLabel}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
