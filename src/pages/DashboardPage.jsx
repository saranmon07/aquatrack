import { Calendar, Droplets, Flame, GlassWater, Target, CheckCircle2 } from 'lucide-react';
import Card from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import CircularProgress from '../components/dashboard/CircularProgress';
import QuickAddButtons from '../components/dashboard/QuickAddButtons';
import VirtualPlantCard from '../components/dashboard/VirtualPlantCard';
import IntakeHistoryCard from '../components/dashboard/IntakeHistoryCard';
import { useHydration } from '../context/HydrationContext';
import { formatDisplayDate, formatMl } from '../utils/hydrationUtils';

/**
 * Primary Dashboard view displaying daily hydration progress, quick add controls,
 * virtual plant growth, streak, and recent intake history.
 */
export default function DashboardPage() {
  const { state, metrics, addWaterIntake, undoLastIntake } = useHydration();
  const firstName = state.user.fullName.split(' ')[0];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header greeting and date */}
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-main sm:text-3xl dark:text-slate-100">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-muted dark:text-slate-400">
            <Calendar className="h-4 w-4 text-aqua-primary" />
            {formatDisplayDate()}
          </p>
        </div>

        {metrics.goalReached && (
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Daily goal completed!
          </div>
        )}
      </section>

      {/* Main grid: Hydration progress card + Virtual plant card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 flex flex-col justify-between p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">
                Daily Water Intake
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
                Tap a button below to log your drink
              </p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-aqua-light px-3 py-1 text-xs font-semibold text-aqua-dark dark:bg-aqua-primary/20 dark:text-blue-300">
              Goal: {formatMl(metrics.dailyGoalMl)}
            </span>
          </div>

          <div className="my-6 flex flex-col items-center justify-center">
            <CircularProgress
              currentMl={metrics.totalIntakeMl}
              goalMl={metrics.dailyGoalMl}
              percent={metrics.progressPercent}
            />
            <p className="mt-4 text-sm font-medium text-ink-muted dark:text-slate-400">
              {metrics.remainingMl > 0 ? (
                <>
                  <span className="font-semibold text-ink-main dark:text-slate-100">
                    {formatMl(metrics.remainingMl)}
                  </span>{' '}
                  remaining to reach your daily goal
                </>
              ) : (
                <span className="font-semibold text-aqua-dark dark:text-blue-300">
                  Awesome work! You surpassed your goal by{' '}
                  {formatMl(metrics.totalIntakeMl - metrics.dailyGoalMl)}.
                </span>
              )}
            </p>
          </div>

          <QuickAddButtons
            onAdd={addWaterIntake}
            onUndo={undoLastIntake}
            canUndo={state.todayLogs.length > 0}
          />
        </Card>

        <div className="lg:col-span-5">
          <VirtualPlantCard
            plantStage={metrics.plantStage}
            progressPercent={metrics.progressPercent}
          />
        </div>
      </section>

      {/* Summary metric tiles */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Target}
          label="Daily Goal"
          value={formatMl(metrics.dailyGoalMl)}
          helper="Target hydration"
        />
        <StatCard
          icon={Droplets}
          label="Remaining"
          value={formatMl(metrics.remainingMl)}
          helper={metrics.remainingMl === 0 ? 'Goal met today!' : 'Left to drink'}
        />
        <StatCard
          icon={GlassWater}
          label="Glasses Consumed"
          value={`${metrics.glassesConsumed}`}
          helper={`Based on ${metrics.glassSizeMl} ml glass`}
        />
        <StatCard
          icon={Flame}
          label="Current Streak"
          value={`${metrics.streakDays} days`}
          helper="Keep it going!"
          iconBgClass="bg-amber-50 text-amber-500"
        />
      </section>

      {/* Recent water intake history */}
      <section>
        <IntakeHistoryCard logs={state.todayLogs} onUndo={undoLastIntake} />
      </section>
    </div>
  );
}
