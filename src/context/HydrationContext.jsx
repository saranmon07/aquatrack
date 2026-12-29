import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ACHIEVEMENT_DEFINITIONS,
  BASE_STREAK_DAYS,
  DEFAULT_REMINDERS,
  DEFAULT_SETTINGS,
  DEFAULT_USER,
  SAMPLE_PAST_WEEK,
  createInitialLogs,
} from '../data/sampleData';
import {
  buildWeeklyData,
  calculateProgressPercent,
  evaluateAchievements,
  getPlantStage,
} from '../utils/hydrationUtils';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  deleteTodayWaterLogs,
  deleteWaterLog,
  fetchUserHydrationData,
  insertWaterLog,
  upsertProfileAndSettings,
  upsertReminderSettings,
} from '../services/hydrationService';
import {
  getNotificationPermission,
  isWithinReminderWindow,
  sendWaterNotification,
} from '../utils/notifications';

const STORAGE_KEY = 'aquatrack_app_state_v1';

const HydrationContext = createContext(null);

// Build initial default state for a fresh browser session (local demo mode).
function getDefaultState() {
  return {
    user: DEFAULT_USER,
    settings: DEFAULT_SETTINGS,
    reminders: DEFAULT_REMINDERS,
    todayLogs: createInitialLogs(),
    baseStreakDays: BASE_STREAK_DAYS,
    pastWeek: SAMPLE_PAST_WEEK,
    isAuthenticated: true,
  };
}

// Safely read persisted local preview state from localStorage.
function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();

    const parsed = JSON.parse(raw);
    return {
      ...getDefaultState(),
      ...parsed,
      user: { ...DEFAULT_USER, ...(parsed.user || {}) },
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      reminders: { ...DEFAULT_REMINDERS, ...(parsed.reminders || {}) },
      todayLogs: Array.isArray(parsed.todayLogs) ? parsed.todayLogs : createInitialLogs(),
      pastWeek: Array.isArray(parsed.pastWeek) ? parsed.pastWeek : SAMPLE_PAST_WEEK,
    };
  } catch (error) {
    console.warn('Could not load saved AquaTrack state; using defaults.', error);
    return getDefaultState();
  }
}

export function HydrationProvider({ children }) {
  const [state, setState] = useState(() =>
    isSupabaseConfigured
      ? {
          user: { fullName: '', email: '' },
          settings: DEFAULT_SETTINGS,
          reminders: DEFAULT_REMINDERS,
          todayLogs: [],
          baseStreakDays: 0,
          pastWeek: [
            { dayLabel: 'Sun', amountMl: 0 },
            { dayLabel: 'Mon', amountMl: 0 },
            { dayLabel: 'Tue', amountMl: 0 },
            { dayLabel: 'Wed', amountMl: 0 },
            { dayLabel: 'Thu', amountMl: 0 },
            { dayLabel: 'Fri', amountMl: 0 },
          ],
          isAuthenticated: false,
        }
      : loadLocalState()
  );

  const [sessionUser, setSessionUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');
  const lastReminderSentRef = useRef(0);

  // Load user hydration records from Supabase when a session is active.
  const loadRemoteData = useCallback(async (authUser) => {
    try {
      setSyncError('');
      const data = await fetchUserHydrationData(authUser.id);

      setState((prev) => ({
        ...prev,
        user: data.user || {
          fullName: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'AquaTrack User',
          email: authUser.email || '',
        },
        settings: data.settings || prev.settings,
        reminders: data.reminders || prev.reminders,
        todayLogs: data.todayLogs,
        pastWeek: data.pastWeek,
        baseStreakDays: data.baseStreakDays,
        isAuthenticated: true,
      }));
    } catch (error) {
      console.error('Failed to fetch AquaTrack data from Supabase:', error);
      const detail = error?.message ? ` (${error.message})` : '';
      setSyncError(
        `Could not load your saved data from Supabase${detail}. Please run the updated schema.sql / GRANT query in Supabase SQL Editor.`
      );
    }
  }, []);

  // Listen to Supabase authentication state when configured.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let mounted = true;

    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!mounted) return;
      if (error) {
        console.error('Error checking Supabase session:', error);
      }

      const authUser = data?.session?.user || null;
      setSessionUser(authUser);

      if (authUser) {
        await loadRemoteData(authUser);
      } else {
        setState((prev) => ({ ...prev, isAuthenticated: false }));
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      const authUser = session?.user || null;
      setSessionUser(authUser);

      if (authUser) {
        await loadRemoteData(authUser);
      } else {
        setState((prev) => ({
          ...prev,
          user: { fullName: '', email: '' },
          todayLogs: [],
          baseStreakDays: 0,
          isAuthenticated: false,
        }));
      }
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadRemoteData]);

  // Save state changes to localStorage only in local demo mode.
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Could not save AquaTrack state to localStorage.', error);
    }
  }, [state]);

  // Apply light/dark theme preference to the root HTML element.
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Schedule in-browser hydration reminder notifications while the tab is open.
  useEffect(() => {
    if (!state.reminders.enabled) return undefined;
    if (getNotificationPermission() !== 'granted') return undefined;

    const intervalMs = Math.max(15, Number(state.reminders.intervalMinutes) || 60) * 60 * 1000;

    const checkAndNotify = () => {
      const now = new Date();
      if (!isWithinReminderWindow(now, state.reminders.startTime, state.reminders.endTime)) {
        return;
      }

      const elapsed = Date.now() - lastReminderSentRef.current;
      if (elapsed >= intervalMs) {
        const sent = sendWaterNotification({
          title: 'Time to drink water!',
          body: 'Log your next glass in AquaTrack to stay on track with your daily goal.',
        });
        if (sent) {
          lastReminderSentRef.current = Date.now();
        }
      }
    };

    const timerId = window.setInterval(checkAndNotify, 60 * 1000);
    return () => window.clearInterval(timerId);
  }, [state.reminders]);

  // Derived hydration metrics calculated from current logs and settings.
  const metrics = useMemo(() => {
    const totalIntakeMl = state.todayLogs.reduce((sum, entry) => sum + entry.amountMl, 0);
    const dailyGoalMl = state.settings.dailyGoalMl;
    const glassSizeMl = Math.max(50, state.settings.glassSizeMl || 250);
    const remainingMl = Math.max(0, dailyGoalMl - totalIntakeMl);
    const progressPercent = calculateProgressPercent(totalIntakeMl, dailyGoalMl);
    const glassesConsumed = Number((totalIntakeMl / glassSizeMl).toFixed(1));
    const goalReached = totalIntakeMl >= dailyGoalMl;
    const streakDays = goalReached ? state.baseStreakDays + 1 : state.baseStreakDays;
    const plantStage = getPlantStage(progressPercent);

    const weeklyData = buildWeeklyData(state.pastWeek, totalIntakeMl);
    const weeklyTotalMl = weeklyData.reduce((sum, item) => sum + item.amountMl, 0);
    const weeklyAverageMl = Math.round(weeklyTotalMl / weeklyData.length);
    const bestDay = weeklyData.reduce(
      (best, item) => (item.amountMl > best.amountMl ? item : best),
      weeklyData[0]
    );

    const achievements = evaluateAchievements(ACHIEVEMENT_DEFINITIONS, {
      totalIntakeMl,
      dailyGoalMl,
      logCount: state.todayLogs.length,
      streakDays,
    });

    const unlockedCount = achievements.filter((item) => item.unlocked).length;

    return {
      totalIntakeMl,
      dailyGoalMl,
      glassSizeMl,
      remainingMl,
      progressPercent,
      glassesConsumed,
      goalReached,
      streakDays,
      plantStage,
      weeklyData,
      weeklyTotalMl,
      weeklyAverageMl,
      bestDay,
      achievements,
      unlockedCount,
    };
  }, [state.todayLogs, state.settings, state.baseStreakDays, state.pastWeek]);

  // Add a new water intake entry (syncs to Supabase when connected).
  const addWaterIntake = async (amountMl) => {
    if (!amountMl || amountMl <= 0) return;
    setSyncError('');

    const tempLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      amountMl: Number(amountMl),
      timestamp: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      todayLogs: [...prev.todayLogs, tempLog],
    }));

    if (isSupabaseConfigured && sessionUser) {
      try {
        const savedLog = await insertWaterLog(sessionUser.id, amountMl);
        setState((prev) => ({
          ...prev,
          todayLogs: prev.todayLogs.map((log) => (log.id === tempLog.id ? savedLog : log)),
        }));
      } catch (error) {
        console.error('Failed to save water log:', error);
        setSyncError('Failed to save your drink to Supabase.');
        setState((prev) => ({
          ...prev,
          todayLogs: prev.todayLogs.filter((log) => log.id !== tempLog.id),
        }));
      }
    }
  };

  // Undo the most recently added water intake entry.
  const undoLastIntake = async () => {
    if (state.todayLogs.length === 0) return;
    setSyncError('');

    const lastLog = state.todayLogs[state.todayLogs.length - 1];

    setState((prev) => ({
      ...prev,
      todayLogs: prev.todayLogs.slice(0, -1),
    }));

    if (isSupabaseConfigured && sessionUser && lastLog?.id) {
      try {
        await deleteWaterLog(lastLog.id);
      } catch (error) {
        console.error('Failed to undo water log:', error);
        setSyncError('Failed to remove the last drink from Supabase.');
        setState((prev) => ({
          ...prev,
          todayLogs: [...prev.todayLogs, lastLog],
        }));
      }
    }
  };

  // Reset today's logs back to empty.
  const resetTodayLogs = async () => {
    setSyncError('');
    const previousLogs = state.todayLogs;

    setState((prev) => ({
      ...prev,
      todayLogs: [],
    }));

    if (isSupabaseConfigured && sessionUser) {
      try {
        await deleteTodayWaterLogs(sessionUser.id);
      } catch (error) {
        console.error("Failed to reset today's logs:", error);
        setSyncError("Could not reset today's logs in Supabase.");
        setState((prev) => ({
          ...prev,
          todayLogs: previousLogs,
        }));
      }
    }
  };

  // Update reminder preferences.
  const updateReminders = async (nextReminders) => {
    setSyncError('');
    const merged = { ...state.reminders, ...nextReminders };

    setState((prev) => ({
      ...prev,
      reminders: merged,
    }));

    lastReminderSentRef.current = Date.now();

    if (isSupabaseConfigured && sessionUser) {
      try {
        await upsertReminderSettings(sessionUser.id, merged);
      } catch (error) {
        console.error('Failed to save reminders:', error);
        setSyncError('Could not save reminder settings to Supabase.');
      }
    }
  };

  // Update user profile and hydration preferences.
  const updateUserAndSettings = async ({ user, settings }) => {
    setSyncError('');

    setState((prev) => ({
      ...prev,
      user: user ? { ...prev.user, ...user } : prev.user,
      settings: settings ? { ...prev.settings, ...settings } : prev.settings,
    }));

    if (isSupabaseConfigured && sessionUser) {
      try {
        await upsertProfileAndSettings(sessionUser.id, { user, settings });
      } catch (error) {
        console.error('Failed to update profile/settings:', error);
        setSyncError('Could not save profile preferences to Supabase.');
      }
    }
  };

  // Sign in (Supabase Auth when configured, local demo fallback otherwise).
  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      setState((prev) => ({
        ...prev,
        user: email ? { ...prev.user, email } : prev.user,
        isAuthenticated: true,
      }));
      return { error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: error.message };
    }

    // Update auth state immediately so navigating to "/" doesn't bounce back to "/login".
    const authUser = data?.session?.user || data?.user || null;
    if (authUser) {
      setSessionUser(authUser);
      setState((prev) => ({ ...prev, isAuthenticated: true }));
      await loadRemoteData(authUser);
    }

    return { error: null };
  };

  // Sign up (Supabase Auth when configured, local demo fallback otherwise).
  const signUp = async ({ fullName, email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      setState((prev) => ({
        ...prev,
        user: {
          fullName: fullName || prev.user.fullName,
          email: email || prev.user.email,
        },
        isAuthenticated: true,
      }));
      return { error: null, needsEmailConfirmation: false };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) {
      return { error: error.message, needsEmailConfirmation: false };
    }

    const authUser = data?.session?.user || null;
    if (authUser) {
      setSessionUser(authUser);
      setState((prev) => ({ ...prev, isAuthenticated: true }));
      await loadRemoteData(authUser);
    }

    return {
      error: null,
      needsEmailConfirmation: !data?.session,
    };
  };

  // Send a password reset email via Supabase Auth.
  const sendPasswordReset = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: null,
        message:
          'Local demo mode: add your Supabase credentials to .env.local to send real password reset emails.',
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) return { error: error.message, message: null };
    return {
      error: null,
      message: 'Password reset link sent! Check your email inbox.',
    };
  };

  // Sign out of Supabase or return to login in demo mode.
  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const clearSyncError = () => setSyncError('');

  const value = {
    state,
    metrics,
    isSupabaseConfigured,
    authLoading,
    syncError,
    clearSyncError,
    addWaterIntake,
    undoLastIntake,
    resetTodayLogs,
    updateReminders,
    updateUserAndSettings,
    signIn,
    signUp,
    sendPasswordReset,
    signOut,
  };

  return <HydrationContext.Provider value={value}>{children}</HydrationContext.Provider>;
}

export function useHydration() {
  const context = useContext(HydrationContext);
  if (!context) {
    throw new Error('useHydration must be used inside a HydrationProvider');
  }
  return context;
}
