import { supabase } from '../lib/supabaseClient';

/**
 * Helper to convert a Date into a YYYY-MM-DD local date key.
 */
export function toLocalDateKey(dateInput) {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Fetch the authenticated user's profile, reminder settings, and last 30 days of logs.
 */
export async function fetchUserHydrationData(userId) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [profileRes, remindersRes, logsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('reminder_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase
      .from('water_logs')
      .select('id, amount_ml, logged_at')
      .eq('user_id', userId)
      .gte('logged_at', thirtyDaysAgo.toISOString())
      .order('logged_at', { ascending: true }),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (remindersRes.error) throw remindersRes.error;
  if (logsRes.error) throw logsRes.error;

  const dailyGoalMl = profileRes.data?.daily_goal_ml ?? 2500;
  const allLogs = logsRes.data || [];

  // Group logs by local calendar day so past week & streaks reflect real DB rows.
  const todayKey = toLocalDateKey(new Date());
  const totalsByDate = new Map();
  const todayLogs = [];

  for (const row of allLogs) {
    const key = toLocalDateKey(row.logged_at);
    totalsByDate.set(key, (totalsByDate.get(key) || 0) + row.amount_ml);
    if (key === todayKey) {
      todayLogs.push({
        id: row.id,
        amountMl: row.amount_ml,
        timestamp: row.logged_at,
      });
    }
  }

  // Build the previous 6 days (oldest -> newest) for the Statistics chart.
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const pastWeek = [];
  for (let offset = 6; offset >= 1; offset -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const key = toLocalDateKey(d);
    pastWeek.push({
      dayLabel: dayNames[d.getDay()],
      amountMl: totalsByDate.get(key) || 0,
    });
  }

  // Calculate consecutive prior days where the user met their daily goal.
  let baseStreakDays = 0;
  for (let offset = 1; offset <= 30; offset += 1) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const key = toLocalDateKey(d);
    if ((totalsByDate.get(key) || 0) >= dailyGoalMl) {
      baseStreakDays += 1;
    } else {
      break;
    }
  }

  return {
    user: profileRes.data
      ? {
          fullName: profileRes.data.full_name,
          email: profileRes.data.email,
        }
      : null,
    settings: profileRes.data
      ? {
          dailyGoalMl: profileRes.data.daily_goal_ml,
          glassSizeMl: profileRes.data.glass_size_ml,
          theme: profileRes.data.theme,
        }
      : null,
    reminders: remindersRes.data
      ? {
          enabled: remindersRes.data.enabled,
          startTime: remindersRes.data.start_time,
          endTime: remindersRes.data.end_time,
          intervalMinutes: remindersRes.data.interval_minutes,
        }
      : null,
    todayLogs,
    pastWeek,
    baseStreakDays,
  };
}

/**
 * Insert a new water intake entry in Supabase and return the normalized log object.
 */
export async function insertWaterLog(userId, amountMl) {
  const { data, error } = await supabase
    .from('water_logs')
    .insert({
      user_id: userId,
      amount_ml: Number(amountMl),
      logged_at: new Date().toISOString(),
    })
    .select('id, amount_ml, logged_at')
    .single();

  if (error) throw error;

  return {
    id: data.id,
    amountMl: data.amount_ml,
    timestamp: data.logged_at,
  };
}

/**
 * Delete a specific water intake entry by ID (used by Undo).
 */
export async function deleteWaterLog(logId) {
  const { error } = await supabase.from('water_logs').delete().eq('id', logId);
  if (error) throw error;
}

/**
 * Delete all of today's water logs for the authenticated user.
 */
export async function deleteTodayWaterLogs(userId) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const { error } = await supabase
    .from('water_logs')
    .delete()
    .eq('user_id', userId)
    .gte('logged_at', startOfDay.toISOString())
    .lte('logged_at', endOfDay.toISOString());

  if (error) throw error;
}

/**
 * Save user profile and hydration preferences to Supabase.
 */
export async function upsertProfileAndSettings(userId, { user, settings }) {
  const payload = {
    id: userId,
    updated_at: new Date().toISOString(),
  };

  if (user?.fullName !== undefined) payload.full_name = user.fullName;
  if (user?.email !== undefined) payload.email = user.email;
  if (settings?.dailyGoalMl !== undefined) payload.daily_goal_ml = settings.dailyGoalMl;
  if (settings?.glassSizeMl !== undefined) payload.glass_size_ml = settings.glassSizeMl;
  if (settings?.theme !== undefined) payload.theme = settings.theme;

  const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });
  if (error) throw error;
}

/**
 * Save reminder preferences to Supabase.
 */
export async function upsertReminderSettings(userId, reminders) {
  const { error } = await supabase.from('reminder_settings').upsert(
    {
      user_id: userId,
      enabled: reminders.enabled,
      start_time: reminders.startTime,
      end_time: reminders.endTime,
      interval_minutes: Number(reminders.intervalMinutes),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (error) throw error;
}
