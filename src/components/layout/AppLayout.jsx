import { Outlet } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import BrandLogo from '../ui/BrandLogo';
import { useHydration } from '../../context/HydrationContext';

/**
 * Main authenticated application shell wrapping Dashboard, Reminders, Statistics, Achievements, and Settings.
 */
export default function AppLayout() {
  const { metrics, syncError, clearSyncError } = useHydration();

  return (
    <div className="min-h-screen bg-aqua-bg dark:bg-slate-950">
      <Sidebar />

      {/* Mobile compact header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-blue-100/80 bg-white/95 px-4 py-3 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <BrandLogo />
        <div className="rounded-full bg-aqua-light px-3 py-1 text-xs font-semibold text-aqua-dark dark:bg-aqua-primary/20 dark:text-blue-300">
          {metrics.progressPercent}% today
        </div>
      </header>

      {/* Content area offset for sidebar on desktop and bottom nav on mobile */}
      <main className="md:pl-64 pb-24 md:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {syncError && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{syncError}</span>
              </div>
              <button
                type="button"
                onClick={clearSyncError}
                aria-label="Dismiss error"
                className="rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900/40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <Outlet />
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
