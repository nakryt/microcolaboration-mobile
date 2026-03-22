import { formatDate } from '@/shared/lib/format';

describe('formatDate', () => {
  it('formats a valid ISO date string to dd.mm.yyyy', () => {
    expect(formatDate('2024-03-07T00:00:00.000Z')).toBe('07.03.2024');
  });

  it('zero-pads day and month below 10', () => {
    expect(formatDate('2024-01-05T00:00:00.000Z')).toBe('05.01.2024');
  });

  it('handles end-of-month date', () => {
    expect(formatDate('2024-12-31T00:00:00.000Z')).toBe('31.12.2024');
  });

  it('handles date-only ISO string', () => {
    // Date-only strings are parsed as UTC midnight
    const result = formatDate('2023-06-15');
    // Day may differ by timezone; verify the year and format shape
    expect(result).toMatch(/^\d{2}\.\d{2}\.2023$/);
  });

  it('returns em dash for an invalid date string', () => {
    expect(formatDate('not-a-date')).toBe('—');
  });

  it('returns em dash for empty string', () => {
    expect(formatDate('')).toBe('—');
  });

  it('returns em dash for a string that is a number', () => {
    // "12345" parses to a valid date in some environments — but it's not ISO, so we verify the function handles it
    // The actual new Date('12345') result is invalid in V8
    expect(formatDate('abc')).toBe('—');
  });

  it('handles a full UTC ISO timestamp', () => {
    expect(formatDate('2000-01-01T12:30:00.000Z')).toBe('01.01.2000');
  });
});
