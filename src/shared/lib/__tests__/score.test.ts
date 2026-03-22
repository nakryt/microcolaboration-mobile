import { getScoreClass } from '@/shared/lib/score';

describe('getScoreClass', () => {
  it('returns bg-green-500 for score of exactly 70', () => {
    expect(getScoreClass(70)).toBe('bg-green-500');
  });

  it('returns bg-green-500 for score above 70', () => {
    expect(getScoreClass(100)).toBe('bg-green-500');
    expect(getScoreClass(71)).toBe('bg-green-500');
  });

  it('returns bg-yellow-500 for score of exactly 50', () => {
    expect(getScoreClass(50)).toBe('bg-yellow-500');
  });

  it('returns bg-yellow-500 for score between 50 and 69 inclusive', () => {
    expect(getScoreClass(69)).toBe('bg-yellow-500');
    expect(getScoreClass(60)).toBe('bg-yellow-500');
  });

  it('returns bg-red-500 for score of 49', () => {
    expect(getScoreClass(49)).toBe('bg-red-500');
  });

  it('returns bg-red-500 for score of 0', () => {
    expect(getScoreClass(0)).toBe('bg-red-500');
  });

  it('returns bg-red-500 for negative score', () => {
    expect(getScoreClass(-1)).toBe('bg-red-500');
  });
});
