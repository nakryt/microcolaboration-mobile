/**
 * Formats an ISO date string as a human-readable relative time label.
 * Accepts a `t` i18n function so labels are fully localised.
 * Intended for chat room list timestamps.
 *
 * The `t` parameter accepts any callable that takes a string key and returns
 * a string — compatible with react-i18next's TFunction.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatRelativeTime(isoString: string, t: (...args: any[]) => string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);

  if (diffMin < 1) return t('chat.justNow');
  if (diffMin < 60) return `${diffMin}${t('chat.minutesSuffix')}`;
  if (diffHours < 24) return `${diffHours}${t('chat.hoursSuffix')}`;

  // Check if it was yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    return t('chat.yesterday');
  }

  // Older — format as DD.MM
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}`;
}

/**
 * Formats an ISO date string as HH:MM time.
 */
export function formatMessageTime(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}
