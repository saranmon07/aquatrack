// Default sample data for the frontend prototype.
// In a future stage, these defaults can be replaced with Supabase database queries.

export const QUICK_ADD_OPTIONS = [100, 200, 250, 500];

export const DEFAULT_USER = {
  fullName: 'Alex Morgan',
  email: 'alex.morgan@example.com',
};

export const DEFAULT_SETTINGS = {
  dailyGoalMl: 2500,
  glassSizeMl: 250,
  theme: 'light', // 'light' | 'dark'
};

export const DEFAULT_REMINDERS = {
  enabled: true,
  startTime: '08:00',
  endTime: '21:00',
  intervalMinutes: 60,
};

// Initial sample water logs for today so the dashboard feels lively on first visit.
export function createInitialLogs() {
  const now = new Date();
  const makeTime = (hours, minutes) => {
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString();
  };

  return [
    { id: 'log-1', amountMl: 250, timestamp: makeTime(8, 15) },
    { id: 'log-2', amountMl: 500, timestamp: makeTime(10, 5) },
    { id: 'log-3', amountMl: 250, timestamp: makeTime(12, 30) },
    { id: 'log-4', amountMl: 200, timestamp: makeTime(14, 45) },
  ];
}

// Sample daily intake totals for the previous 6 days (in ml).
// Today's bar is always replaced live with the user's current intake.
export const SAMPLE_PAST_WEEK = [
  { dayLabel: 'Mon', amountMl: 2250 },
  { dayLabel: 'Tue', amountMl: 2600 },
  { dayLabel: 'Wed', amountMl: 2500 },
  { dayLabel: 'Thu', amountMl: 1950 },
  { dayLabel: 'Fri', amountMl: 2750 },
  { dayLabel: 'Sat', amountMl: 2550 },
];

// Base streak count from previous consecutive days (sample data).
export const BASE_STREAK_DAYS = 4;

// Achievement metadata definitions.
export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'first-glass',
    title: 'First Glass',
    description: 'Log your very first drink of water today.',
    requirementText: 'Log at least 1 intake entry',
    icon: 'Droplets',
  },
  {
    id: 'daily-goal',
    title: 'Daily Goal Completed',
    description: 'Reach 100% of your daily hydration target.',
    requirementText: 'Meet your daily ml goal',
    icon: 'Target',
  },
  {
    id: 'streak-3',
    title: '3-Day Streak',
    description: 'Stay consistently hydrated for 3 days in a row.',
    requirementText: 'Maintain a 3-day streak',
    icon: 'Flame',
  },
  {
    id: 'streak-7',
    title: '7-Day Streak',
    description: 'Keep your hydration habit strong for a full week.',
    requirementText: 'Maintain a 7-day streak',
    icon: 'CalendarCheck',
  },
  {
    id: 'hydration-champion',
    title: 'Hydration Champion',
    description: 'Drink 3,000 ml or more in a single day.',
    requirementText: 'Reach 3,000 ml in one day',
    icon: 'Trophy',
  },
];
