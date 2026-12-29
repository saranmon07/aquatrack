// Helper functions for formatting, calculations, plant growth, and achievements.

/**
 * Format a Date object into a friendly heading, e.g. "Saturday, December 19, 2026".
 */
export function formatDisplayDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format an ISO timestamp into a short local time string, e.g. "08:15 AM".
 */
export function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format milliliters nicely with commas (e.g. "2,500 ml").
 */
export function formatMl(amount) {
  return `${Math.round(amount).toLocaleString()} ml`;
}

/**
 * Calculate percentage of daily goal completed (clamped between 0 and 100 for display rings).
 */
export function calculateProgressPercent(currentMl, goalMl) {
  if (!goalMl || goalMl <= 0) return 0;
  return Math.min(100, Math.round((currentMl / goalMl) * 100));
}

/**
 * Determine the virtual plant growth stage based on hydration progress percentage.
 */
export function getPlantStage(progressPercent) {
  if (progressPercent === 0) {
    return {
      level: 0,
      name: 'Waiting Seed',
      message: 'Take your first sip to awaken the seed.',
      mood: 'Dry soil',
    };
  }
  if (progressPercent < 25) {
    return {
      level: 1,
      name: 'Tiny Sprout',
      message: 'A tiny sprout just popped up! Keep going.',
      mood: 'Awakening',
    };
  }
  if (progressPercent < 50) {
    return {
      level: 2,
      name: 'Growing Seedling',
      message: 'Fresh leaves are unfolding with every glass.',
      mood: 'Sprouting',
    };
  }
  if (progressPercent < 75) {
    return {
      level: 3,
      name: 'Healthy Plant',
      message: 'You are more than halfway there — looking lush!',
      mood: 'Hydrated',
    };
  }
  if (progressPercent < 100) {
    return {
      level: 4,
      name: 'Thriving Bud',
      message: 'Almost at 100%! A flower bud is forming.',
      mood: 'Thriving',
    };
  }
  return {
    level: 5,
    name: 'Full Bloom',
    message: 'Daily goal reached! Your plant is blooming brightly.',
    mood: 'Blooming',
  };
}

/**
 * Generate a preview list of upcoming reminder times based on user settings.
 */
export function generateReminderSchedule({ startTime, endTime, intervalMinutes }) {
  if (!startTime || !endTime || !intervalMinutes || intervalMinutes <= 0) {
    return [];
  }

  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);

  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;

  if (startTotal >= endTotal) {
    return [];
  }

  const times = [];
  for (let mins = startTotal; mins <= endTotal && times.length < 18; mins += intervalMinutes) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const displayM = String(m).padStart(2, '0');
    times.push(`${displayH}:${displayM} ${period}`);
  }

  return times;
}

/**
 * Compute unlock status and progress details for every achievement card.
 */
export function evaluateAchievements(definitions, { totalIntakeMl, dailyGoalMl, logCount, streakDays }) {
  const safeGoal = Math.max(dailyGoalMl, 1);

  return definitions.map((item) => {
    let unlocked = false;
    let progressLabel = '';

    switch (item.id) {
      case 'first-glass':
        unlocked = logCount >= 1;
        progressLabel = unlocked ? '1 / 1 glass logged' : '0 / 1 glass logged';
        break;
      case 'daily-goal':
        unlocked = totalIntakeMl >= safeGoal;
        progressLabel = `${formatMl(Math.min(totalIntakeMl, safeGoal))} / ${formatMl(safeGoal)}`;
        break;
      case 'streak-3':
        unlocked = streakDays >= 3;
        progressLabel = `${Math.min(streakDays, 3)} / 3 days`;
        break;
      case 'streak-7':
        unlocked = streakDays >= 7;
        progressLabel = `${Math.min(streakDays, 7)} / 7 days`;
        break;
      case 'hydration-champion':
        unlocked = totalIntakeMl >= 3000;
        progressLabel = `${formatMl(Math.min(totalIntakeMl, 3000))} / 3,000 ml`;
        break;
      default:
        break;
    }

    return {
      ...item,
      unlocked,
      progressLabel,
    };
  });
}

/**
 * Build the 7-day weekly dataset combining sample past days with live today data.
 */
export function buildWeeklyData(pastDays, todayAmountMl) {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();

  const days = pastDays.map((entry, index) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (pastDays.length - index));
    return {
      day: dayNames[d.getDay()],
      amountMl: entry.amountMl,
      isToday: false,
    };
  });

  days.push({
    day: 'Today',
    amountMl: todayAmountMl,
    isToday: true,
  });

  return days;
}
