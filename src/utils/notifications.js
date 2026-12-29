// Browser Notification API helper functions for hydration reminders.

/**
 * Check whether the current browser supports the Notification API.
 */
export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Safely read current notification permission ('granted' | 'denied' | 'default' | 'unsupported').
 */
export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Ask the user for permission to display browser notifications.
 */
export async function requestNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

/**
 * Show a browser notification with clean AquaTrack messaging.
 */
export function sendWaterNotification({ title = 'Time to hydrate!', body } = {}) {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  try {
    new Notification(title, {
      body: body || 'Take a quick sip of water to keep your AquaTrack streak and plant thriving.',
      tag: 'aquatrack-water-reminder',
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Determine if the given Date falls within the user's [startTime, endTime] window.
 */
export function isWithinReminderWindow(date, startTime, endTime) {
  if (!startTime || !endTime) return false;
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  return nowMinutes >= startH * 60 + startM && nowMinutes <= endH * 60 + endM;
}
