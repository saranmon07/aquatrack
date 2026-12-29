import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { HydrationProvider, useHydration } from './context/HydrationContext';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import RemindersPage from './pages/RemindersPage';
import StatisticsPage from './pages/StatisticsPage';
import AchievementsPage from './pages/AchievementsPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

/**
 * Protects app routes when Supabase authentication is configured.
 * In local demo mode (no .env.local keys), routes stay open for instant preview.
 */
function ProtectedRoutes() {
  const { isSupabaseConfigured, authLoading, state } = useHydration();

  if (isSupabaseConfigured && authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-aqua-bg dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-aqua-light border-t-aqua-primary" />
      </div>
    );
  }

  if (isSupabaseConfigured && !state.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

/**
 * Root application component defining routes for auth pages and the main app layout.
 */
export default function App() {
  return (
    <HydrationProvider>
      <BrowserRouter>
        <Routes>
          {/* Standalone authentication screens */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Main app screens sharing sidebar / bottom navigation */}
          <Route element={<ProtectedRoutes />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/reminders" element={<RemindersPage />} />
              <Route path="/statistics" element={<StatisticsPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Fallback redirect to Dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </HydrationProvider>
  );
}
