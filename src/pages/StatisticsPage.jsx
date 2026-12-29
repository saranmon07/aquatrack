import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { Droplets, TrendingUp, Trophy, Calendar } from 'lucide-react';
import Card from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import { useHydration } from '../context/HydrationContext';
import { formatMl } from '../utils/hydrationUtils';

/**
 * Custom tooltip shown when hovering over weekly bar chart columns.
 */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-blue-100 bg-white px-3 py-2 shadow-soft dark:border-slate-700 dark:bg-slate-800">
      <p className="text-xs font-semibold text-ink-main dark:text-slate-100">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-aqua-primary">{formatMl(payload[0].value)}</p>
    </div>
  );
}

/**
 * Statistics page showing live daily intake and a 7-day bar chart powered by Recharts.
 */
export default function StatisticsPage() {
  const { metrics, isSupabaseConfigured } = useHydration();

  const chartMax = Math.max(
    metrics.dailyGoalMl + 500,
    ...metrics.weeklyData.map((d) => d.amountMl + 250)
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-main sm:text-3xl dark:text-slate-100">
          Statistics
        </h1>
        <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
          {isSupabaseConfigured
            ? 'Live daily and weekly hydration totals synced from your Supabase account.'
            : 'Track your daily and weekly hydration consistency. Past days use sample data while Today updates live.'}
        </p>
      </div>

      {/* Key summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Droplets}
          label="Today's Intake"
          value={formatMl(metrics.totalIntakeMl)}
          helper={`${metrics.progressPercent}% of daily goal`}
        />
        <StatCard
          icon={Calendar}
          label="Total Weekly"
          value={formatMl(metrics.weeklyTotalMl)}
          helper="Last 7 days combined"
        />
        <StatCard
          icon={TrendingUp}
          label="Average Daily"
          value={formatMl(metrics.weeklyAverageMl)}
          helper="Per day average"
        />
        <StatCard
          icon={Trophy}
          label="Best Day"
          value={formatMl(metrics.bestDay.amountMl)}
          helper={metrics.bestDay.day}
          iconBgClass="bg-amber-50 text-amber-500"
        />
      </section>

      {/* Weekly bar chart */}
      <Card className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">
              Weekly Water Consumption
            </h2>
            <p className="text-xs text-ink-muted dark:text-slate-400">
              Daily totals in milliliters compared to your {formatMl(metrics.dailyGoalMl)} goal
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-muted dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-aqua-primary" />
              Past days
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-aqua-dark" />
              Today
            </span>
          </div>
        </div>

        <div className="h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={metrics.weeklyData}
              margin={{ top: 12, right: 12, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 12 }}
              />
              <YAxis
                domain={[0, chartMax]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 12 }}
                tickFormatter={(val) => `${val}`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(227, 242, 253, 0.5)' }} />
              <ReferenceLine
                y={metrics.dailyGoalMl}
                stroke="#1565C0"
                strokeDasharray="5 5"
                label={{
                  value: `Goal (${metrics.dailyGoalMl})`,
                  position: 'insideTopRight',
                  fill: '#1565C0',
                  fontSize: 11,
                }}
              />
              <Bar dataKey="amountMl" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {metrics.weeklyData.map((entry) => (
                  <Cell
                    key={entry.day}
                    fill={entry.isToday ? '#1565C0' : '#2196F3'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Daily breakdown table */}
      <Card className="p-6">
        <h2 className="text-base font-semibold text-ink-main dark:text-slate-100 mb-4">
          Daily Breakdown
        </h2>
        <div className="space-y-3">
          {metrics.weeklyData.map((item) => {
            const pct = Math.min(100, Math.round((item.amountMl / metrics.dailyGoalMl) * 100));
            return (
              <div key={item.day} className="flex items-center gap-4">
                <span
                  className={`w-14 text-sm font-semibold ${
                    item.isToday
                      ? 'text-aqua-dark dark:text-blue-300'
                      : 'text-ink-muted dark:text-slate-400'
                  }`}
                >
                  {item.day}
                </span>
                <div className="flex-1 h-2.5 overflow-hidden rounded-full bg-aqua-light dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.isToday ? 'bg-aqua-dark' : 'bg-aqua-primary'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-24 text-right text-sm font-medium text-ink-main dark:text-slate-200">
                  {formatMl(item.amountMl)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
