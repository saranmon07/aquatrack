import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './Sidebar';

/**
 * Mobile bottom navigation bar shown on small screens (< md).
 */
export default function BottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-blue-100 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-700 dark:bg-slate-900/95"
    >
      <div className="grid grid-cols-5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium aqua-transition ${
                isActive
                  ? 'text-aqua-primary dark:text-blue-400'
                  : 'text-ink-muted hover:text-ink-main dark:text-slate-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex h-7 w-10 items-center justify-center rounded-full ${
                    isActive ? 'bg-aqua-light dark:bg-aqua-primary/20' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="truncate">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
