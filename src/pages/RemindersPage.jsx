import { useMemo, useState } from 'react';
import { Bell, BellRing, Clock, CheckCircle2, Info, Send } from 'lucide-react';
import Card from '../components/ui/Card';
import { useHydration } from '../context/HydrationContext';
import { generateReminderSchedule } from '../utils/hydrationUtils';
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendWaterNotification,
} from '../utils/notifications';

const INTERVAL_OPTIONS = [
  { label: 'Every 30 minutes', value: 30 },
  { label: 'Every 45 minutes', value: 45 },
  { label: 'Every 60 minutes', value: 60 },
  { label: 'Every 90 minutes', value: 90 },
  { label: 'Every 2 hours', value: 120 },
];

/**
 * Water drinking reminders configuration page with real Browser Notification API support.
 */
export default function RemindersPage() {
  const { state, updateReminders, isSupabaseConfigured } = useHydration();

  const [enabled, setEnabled] = useState(state.reminders.enabled);
  const [startTime, setStartTime] = useState(state.reminders.startTime);
  const [endTime, setEndTime] = useState(state.reminders.endTime);
  const [intervalMinutes, setIntervalMinutes] = useState(state.reminders.intervalMinutes);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [notifPermission, setNotifPermission] = useState(getNotificationPermission);
  const [notifMessage, setNotifMessage] = useState('');

  const previewTimes = useMemo(
    () => generateReminderSchedule({ startTime, endTime, intervalMinutes }),
    [startTime, endTime, intervalMinutes]
  );

  const handleSave = async (event) => {
    event.preventDefault();
    if (startTime >= endTime) {
      setError('End time must be later than start time.');
      setSaved(false);
      return;
    }

    setError('');
    await updateReminders({
      enabled,
      startTime,
      endTime,
      intervalMinutes: Number(intervalMinutes),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleEnableNotifications = async () => {
    const permission = await requestNotificationPermission();
    setNotifPermission(permission);
    if (permission === 'granted') {
      setNotifMessage('Browser notifications enabled! Reminders will fire while AquaTrack is open.');
    } else if (permission === 'denied') {
      setNotifMessage('Notifications are blocked. Enable them in your browser site settings.');
    } else if (permission === 'unsupported') {
      setNotifMessage('This browser does not support desktop notifications.');
    }
  };

  const handleTestNotification = () => {
    const sent = sendWaterNotification({
      title: 'AquaTrack Test Reminder',
      body: 'Browser notifications are working! Time for a refreshing sip of water.',
    });
    setNotifMessage(
      sent
        ? 'Test notification sent!'
        : 'Allow notification permission first to receive browser alerts.'
    );
    setTimeout(() => setNotifMessage(''), 3500);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-main sm:text-3xl dark:text-slate-100">
          Reminders
        </h1>
        <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
          Customize gentle browser notifications to stay hydrated throughout your day.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-6">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Master on/off toggle */}
            <div className="flex items-center justify-between gap-4 rounded-xl bg-aqua-bg p-4 dark:bg-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-aqua-light text-aqua-primary dark:bg-slate-800">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-main dark:text-slate-100">
                    Water Reminders
                  </p>
                  <p className="text-xs text-ink-muted dark:text-slate-400">
                    {enabled ? 'Active during your scheduled window' : 'Currently paused'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => setEnabled((prev) => !prev)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full aqua-transition focus:outline-none focus:ring-2 focus:ring-aqua-primary/40 ${
                  enabled ? 'bg-aqua-primary' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            )}

            {saved && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Reminder settings saved successfully!
              </div>
            )}

            {/* Time window fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="start-time"
                  className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
                >
                  Start time
                </label>
                <input
                  id="start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  disabled={!enabled}
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:[color-scheme:dark]"
                />
              </div>

              <div>
                <label
                  htmlFor="end-time"
                  className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
                >
                  End time
                </label>
                <input
                  id="end-time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  disabled={!enabled}
                  className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:[color-scheme:dark]"
                />
              </div>
            </div>

            {/* Interval dropdown */}
            <div>
              <label
                htmlFor="reminder-interval"
                className="mb-1.5 block text-sm font-medium text-ink-main dark:text-slate-200"
              >
                Reminder interval
              </label>
              <select
                id="reminder-interval"
                value={intervalMinutes}
                onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                disabled={!enabled}
                className="w-full rounded-xl border border-slate-200 bg-aqua-bg/50 px-3.5 py-2.5 text-sm text-ink-main focus:border-aqua-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-aqua-primary/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {INTERVAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Browser Notifications Control */}
            <div className="rounded-xl border border-blue-100 bg-aqua-bg/70 p-4 space-y-3 dark:border-slate-700 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BellRing className="h-4 w-4 text-aqua-primary" />
                  <p className="text-sm font-semibold text-ink-main dark:text-slate-100">
                    Browser Notifications
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    notifPermission === 'granted'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : notifPermission === 'denied'
                        ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                        : 'bg-aqua-light text-aqua-dark dark:bg-slate-700 dark:text-blue-200'
                  }`}
                >
                  {notifPermission === 'granted'
                    ? 'Allowed'
                    : notifPermission === 'denied'
                      ? 'Blocked'
                      : notifPermission === 'unsupported'
                        ? 'Unsupported'
                        : 'Not enabled'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={handleEnableNotifications}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-aqua-primary px-3.5 py-2 text-xs font-semibold text-white aqua-transition hover:bg-aqua-dark"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Enable Notifications
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTestNotification}
                  disabled={notifPermission !== 'granted'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-aqua-dark aqua-transition hover:bg-aqua-light disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-200 dark:hover:bg-slate-700"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Test Notification
                </button>
              </div>

              {notifMessage && (
                <p className="text-xs text-ink-muted dark:text-slate-300">{notifMessage}</p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl bg-aqua-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm aqua-transition hover:bg-aqua-dark focus:outline-none focus:ring-2 focus:ring-aqua-primary/40"
            >
              Save Settings
            </button>
          </form>
        </Card>

        {/* Preview of generated reminder times */}
        <Card className="lg:col-span-5 p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-5 w-5 text-aqua-primary" />
            <h2 className="text-base font-semibold text-ink-main dark:text-slate-100">
              Schedule Preview
            </h2>
          </div>

          {!enabled ? (
            <p className="text-sm text-ink-muted dark:text-slate-400">
              Turn reminders on to see your daily hydration notification schedule.
            </p>
          ) : previewTimes.length === 0 ? (
            <p className="text-sm text-ink-muted dark:text-slate-400">
              Choose an end time later than your start time to preview reminders.
            </p>
          ) : (
            <>
              <p className="text-xs text-ink-muted dark:text-slate-400 mb-3">
                {previewTimes.length} reminder{previewTimes.length === 1 ? '' : 's'} planned between{' '}
                {startTime} and {endTime}:
              </p>
              <div className="flex flex-wrap gap-2">
                {previewTimes.map((timeLabel) => (
                  <span
                    key={timeLabel}
                    className="rounded-lg bg-aqua-light px-2.5 py-1.5 text-xs font-semibold text-aqua-dark dark:bg-aqua-primary/20 dark:text-blue-200"
                  >
                    {timeLabel}
                  </span>
                ))}
              </div>
            </>
          )}

          <div className="mt-auto pt-6">
            <div className="flex items-start gap-2 rounded-xl bg-aqua-bg p-3 text-xs text-ink-muted dark:bg-slate-700/50 dark:text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-aqua-primary" />
              <span>
                In-browser alerts trigger while AquaTrack is open. Settings are saved to{' '}
                {isSupabaseConfigured ? 'your Supabase account.' : "your browser's local storage."}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
