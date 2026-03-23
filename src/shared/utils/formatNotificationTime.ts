/**
 * Formats an ISO date string as a human-readable relative time label
 * for the notifications screen, using the notifications.* i18n namespace.
 *
 * Accepts a `t` function so labels are fully localised.
 * Returns t('notifications.justNow') for invalid or very recent dates.
 */
export function formatNotificationTime(
  dateStr: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: (...args: any[]) => string,
): string {
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return t('notifications.justNow');
  const diff = Date.now() - parsed.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return t('notifications.justNow');
  if (minutes < 60) return t('notifications.minutesAgo', { num: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('notifications.hoursAgo', { num: hours });
  return t('notifications.daysAgo', { num: Math.floor(hours / 24) });
}
