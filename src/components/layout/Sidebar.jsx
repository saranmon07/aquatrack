import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Bell,
  BarChart3,
  Award,
  Settings,
  Droplet,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { useHydration } from '../../context/HydrationContext';
import { formatMl } from '../../utils/hydrationUtils';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reminders', label: 'Reminders', icon: Bell },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/**
 * Desktop sidebar navigation shown on md+ viewports.
 */
export default function Sidebar() {
  const { metrics, state } = useHydration();

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-blue-100/80 bg-white dark:border-slate-700/80 dark:bg-slate-900 z-30">
      <div className="flex h-20 items-center px-6 border-b border-blue-50 dark:border-slate-800">
        <BrandLogo />
      </div>

      <nav className="flex-1 space-y-1.5 px-4 py-6" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium aqua-transition ${
                isActive
                  ? 'bg-aqua-light text-aqua-dark dark:bg-aqua-primary/20 dark:text-blue-300'
                  : 'text-ink-muted hover:bg-blue-50/70 hover:text-ink-main dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Compact live daily hydration widget in the sidebar footer */}
      <div className="p-4 border-t border-blue-50 dark:border-slate-800">
        <div className="rounded-2xl bg-aqua-bg p-3.5 dark:bg-slate-800">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-main dark:text-slate-200">
            <span className="flex items-center gap-1.5">
              <Droplet className="h-4 w-4 text-aqua-primary fill-aqua-primary/20" />
              Today&apos;s Goal
            </span>
            <span className="text-aqua-dark dark:text-blue-300">{metrics.progressPercent}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-aqua-light dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-aqua-primary transition-all duration-500"
              style={{ width: `${metrics.progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-ink-muted dark:text-slate-400 truncate">
            {formatMl(metrics.totalIntakeMl)} / {formatMl(metrics.dailyGoalMl)}
          </p>
          <p className="mt-1 text-[11px] font-medium text-ink-muted dark:text-slate-400 truncate">
            {state.user.fullName}
          </p>
        </div>
      </div>
    </aside>
  );
}
