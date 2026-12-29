import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Target,
  GlassWater,
  Sun,
  Moon,
  LogOut,
  CheckCircle2,
  RotateCcw,
  Cloud,
  HardDrive,
} from 'lucide-react';
import Card from '../components/ui/Card';
import { useHydration } from '../context/HydrationContext';

const GLASS_SIZE_OPTIONS = [150, 200, 250, 300, 350, 500];

/**
 * Settings screen for user profile, hydration targets, glass size, theme, and logout.
 */
export default function SettingsPage() {
  const navigate = useNavigate();
  const { state, updateUserAndSettings, signOut, resetTodayLogs, isSupabaseConfigured } =
    useHydration();

  const [fullName, setFullName] = useState(state.user.fullName);
  const [email, setEmail] = useState(state.user.email);
  const [dailyGoalMl, setDailyGoalMl] = useState(state.settings.dailyGoalMl);
  const [glassSizeMl, setGlassSizeMl] = useState(state.settings.glassSizeMl);
  const [theme, setTheme] = useState(state.settings.theme);
  const [savedMessage, setSavedMessage] = useState('');

  const handleSave = (event) => {
    event.preventDefault();

    const parsedGoal = Math.max(500, Math.min(8000, Number(dailyGoalMl) || 2500));
    updateUserAndSettings({
      user: {
        fullName: fullName.trim() || 'AquaTrack User',
        email: email.trim() || 'user@example.com',
      },
      settings: {
        dailyGoalMl: parsedGoal,
        glassSizeMl: Number(glassSizeMl),
        theme,
      },
    });

    setDailyGoalMl(parsedGoal);
    setSavedMessage('Settings saved successfully!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  // Apply theme preview immediately when clicked so the user sees instant feedback.
  const handleThemeSelect = (nextTheme) => {
    setTheme(nextTheme);
    updateUserAndSettings({
      settings: { theme: nextTheme },
    });
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleResetToday = () => {
    resetTodayLogs();
    setSavedMessage("Today's water intake log has been reset.");
    setTimeout(() => setSavedMessage(''), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-main sm:text-3xl dark:text-slate-100">
            Settings
          </h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
            Personalize your profile, hydration target, and display preferences.
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold border ${
            isSupabaseConfigured
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-blue-100 bg-white text-aqua-dark dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300'
          }`}
        >
          {isSupabaseConfigured ? (
            <>
              <Cloud className="h-3.5 w-3.5" />
              Supabase Connected
            </>
          ) : (
            <>
              <HardDrive className="h-3.5 w-3.5" />
              Local Demo Mode
            </>
          )}
        </span>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedMessage}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* User profile */}
        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <User className="h-5 w-5 text-aqua-primary" />
            <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">
              User Profile
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-name"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Full name
              </label>
              <input
                id="settings-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Email address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </Card>

        {/* Hydration preferences */}
        <Card className="p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <Target className="h-5 w-5 text-aqua-primary" />
            <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">
              Hydration Preferences
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-goal"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Daily hydration goal (ml)
              </label>
              <input
                id="settings-goal"
                type="number"
                min="500"
                max="8000"
                step="50"
                value={dailyGoalMl}
                onChange={(e) => setDailyGoalMl(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
                Recommended range: 2,000 ml – 3,500 ml per day.
              </p>
            </div>

            <div>
              <label
                htmlFor="settings-glass"
                className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink-main dark:text-slate-200"
              >
                <GlassWater className="h-4 w-4 text-aqua-primary" />
                Preferred glass size (ml)
              </label>
              <select
                id="settings-glass"
                value={glassSizeMl}
                onChange={(e) => setGlassSizeMl(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {GLASS_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size} ml
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
                Used to calculate your total glasses consumed.
              </p>
            </div>
          </div>
        </Card>

        {/* Theme preference */}
        <Card className="p-6">
          <h2 className="text-base font-semibold text-ink-main dark:text-slate-100 mb-4">
            Theme Preference
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-md">
            <button
              type="button"
              onClick={() => handleThemeSelect('light')}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left aqua-transition ${
                theme === 'light'
                  ? 'border-aqua-primary bg-aqua-light/70 text-aqua-dark'
                  : 'border-slate-200 bg-white text-ink-muted hover:border-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <Sun className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Light</p>
                <p className="text-xs opacity-80">Fresh blue &amp; white</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleThemeSelect('dark')}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left aqua-transition ${
                theme === 'dark'
                  ? 'border-aqua-primary bg-aqua-primary/20 text-blue-300'
                  : 'border-slate-200 bg-white text-ink-muted hover:border-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <Moon className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">Dark</p>
                <p className="text-xs opacity-80">Calm night view</p>
              </div>
            </button>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-xl bg-aqua-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm aqua-transition hover:bg-aqua-dark focus:outline-none focus:ring-2 focus:ring-aqua-primary/40"
          >
            Save Preferences
          </button>

          <button
            type="button"
            onClick={handleResetToday}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-muted aqua-transition hover:bg-slate-50 hover:text-ink-main dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Today&apos;s Log
          </button>
        </div>
      </form>

      {/* Account / Logout card */}
      <Card className="p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-red-100 dark:border-red-900/40">
        <div>
          <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">Session</h2>
          <p className="text-xs text-ink-muted dark:text-slate-400">
            Sign out to return to the AquaTrack login screen.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 aqua-transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
        >
          <LogOut className="h-4 w-4" />
          Log Out
        </button>
      </Card>
    </div>
  );
}
