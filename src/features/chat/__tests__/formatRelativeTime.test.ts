import { formatRelativeTime } from '../utils/formatRelativeTime';

describe('formatRelativeTime', () => {
  function isoOffset(offsetMs: number): string {
    return new Date(Date.now() - offsetMs).toISOString();
  }

  it('returns "щойно" for timestamps less than 1 minute ago', () => {
    expect(formatRelativeTime(isoOffset(30_000))).toBe('щойно');
    expect(formatRelativeTime(isoOffset(0))).toBe('щойно');
  });

  it('returns "Xхв" for timestamps in minutes (1–59)', () => {
    expect(formatRelativeTime(isoOffset(60_000))).toBe('1хв');
    expect(formatRelativeTime(isoOffset(5 * 60_000))).toBe('5хв');
    expect(formatRelativeTime(isoOffset(59 * 60_000))).toBe('59хв');
  });

  it('returns "Xгод" for timestamps in hours (1–23)', () => {
    expect(formatRelativeTime(isoOffset(60 * 60_000))).toBe('1год');
    expect(formatRelativeTime(isoOffset(5 * 60 * 60_000))).toBe('5год');
    expect(formatRelativeTime(isoOffset(23 * 60 * 60_000))).toBe('23год');
  });

  it('returns "вчора" for timestamps from yesterday', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(12, 0, 0, 0);
    expect(formatRelativeTime(yesterday.toISOString())).toBe('вчора');
  });

  it('returns "DD.MM" for timestamps older than yesterday', () => {
    const older = new Date();
    older.setDate(older.getDate() - 3);
    const day = String(older.getDate()).padStart(2, '0');
    const month = String(older.getMonth() + 1).padStart(2, '0');
    expect(formatRelativeTime(older.toISOString())).toBe(`${day}.${month}`);
  });

  it('returns empty string for invalid ISO string', () => {
    expect(formatRelativeTime('not-a-date')).toBe('');
  });
});
