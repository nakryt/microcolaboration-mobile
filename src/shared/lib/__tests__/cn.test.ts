import { cn } from '../cn';

describe('cn', () => {
  it('returns single class unchanged', () => {
    expect(cn('foo')).toBe('foo');
  });

  it('merges multiple classes', () => {
    expect(cn('foo', 'bar')).toContain('foo');
    expect(cn('foo', 'bar')).toContain('bar');
  });

  it('ignores falsy values', () => {
    expect(cn('foo', undefined, null as unknown as string, false as unknown as string, '')).toBe('foo');
  });

  it('deduplicates conflicting Tailwind classes (last wins)', () => {
    // tailwind-merge removes earlier conflicting utility
    const result = cn('text-red-500', 'text-blue-500');
    expect(result).not.toContain('text-red-500');
    expect(result).toContain('text-blue-500');
  });

  it('handles conditional class objects via clsx', () => {
    const result = cn({ 'bg-green-500': true, 'bg-red-500': false });
    expect(result).toContain('bg-green-500');
    expect(result).not.toContain('bg-red-500');
  });

  it('returns empty string for no arguments', () => {
    expect(cn()).toBe('');
  });
});
