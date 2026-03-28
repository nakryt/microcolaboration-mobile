import { act, renderHook } from '@testing-library/react-native';
import { useSubscriptionStore } from '../useSubscriptionStore';
import type { SubscriptionStatus } from '@/api/subscriptions/types';

const mockFetchSubscriptionStatus = jest.fn();

jest.mock('@/shared/lib/storage', () => ({
  mmkvStorage: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('@/api/subscriptions', () => ({
  fetchSubscriptionStatus: (...args: unknown[]) => mockFetchSubscriptionStatus(...args),
}));

const INITIAL_STATE = {
  planTier: 'free' as const,
  swipesRemaining: null,
  swipesLimit: null,
  isFreePlan: true,
  isLoaded: false,
};

function makeSubscriptionStatus(overrides: Partial<SubscriptionStatus> = {}): SubscriptionStatus {
  return {
    planTier: 'business',
    status: 'active',
    trialEndsAt: null,
    currentPeriodEnd: '2026-04-22T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    swipesRemaining: 500,
    swipesLimit: 1000,
    canceledAt: null,
    gracePeriodEnd: null,
    lastPaymentFailedAt: null,
    retryCount: 0,
    nextRetryAt: null,
    ...overrides,
  };
}

describe('useSubscriptionStore', () => {
  beforeEach(() => {
    act(() => {
      useSubscriptionStore.setState({ ...INITIAL_STATE });
    });
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('has planTier as free', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      expect(result.current.planTier).toBe('free');
    });

    it('has isFreePlan as true', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      expect(result.current.isFreePlan).toBe(true);
    });

    it('has isLoaded as false', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      expect(result.current.isLoaded).toBe(false);
    });

    it('has swipesRemaining as null', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      expect(result.current.swipesRemaining).toBeNull();
    });

    it('has swipesLimit as null', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      expect(result.current.swipesLimit).toBeNull();
    });
  });

  describe('setStatus', () => {
    it('sets planTier from status', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ planTier: 'business' })); });
      expect(result.current.planTier).toBe('business');
    });

    it('sets isFreePlan to false for business plan', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ planTier: 'business' })); });
      expect(result.current.isFreePlan).toBe(false);
    });

    it('sets isFreePlan to false for business plan', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ planTier: 'business' })); });
      expect(result.current.isFreePlan).toBe(false);
    });

    it('sets isFreePlan to true for free plan', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ planTier: 'business' })); });
      act(() => { result.current.setStatus(makeSubscriptionStatus({ planTier: 'free' })); });
      expect(result.current.isFreePlan).toBe(true);
    });

    it('sets isLoaded to true', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus()); });
      expect(result.current.isLoaded).toBe(true);
    });

    it('sets swipesRemaining from status', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ swipesRemaining: 250 })); });
      expect(result.current.swipesRemaining).toBe(250);
    });

    it('sets swipesLimit from status', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ swipesLimit: 1000 })); });
      expect(result.current.swipesLimit).toBe(1000);
    });

    it('sets swipesRemaining to null when status has null', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setStatus(makeSubscriptionStatus({ swipesRemaining: null })); });
      expect(result.current.swipesRemaining).toBeNull();
    });
  });

  describe('setSwipesRemaining', () => {
    it('accepts 0 as a valid value', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setSwipesRemaining(0); });
      expect(result.current.swipesRemaining).toBe(0);
    });

    it('accepts 10000 as a valid value', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setSwipesRemaining(10000); });
      expect(result.current.swipesRemaining).toBe(10000);
    });

    it('accepts a value in the middle of the valid range', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { result.current.setSwipesRemaining(500); });
      expect(result.current.swipesRemaining).toBe(500);
    });

    it('rejects negative values and leaves state unchanged', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { useSubscriptionStore.setState({ swipesRemaining: 100 }); });
      act(() => { result.current.setSwipesRemaining(-1); });
      expect(result.current.swipesRemaining).toBe(100);
    });

    it('rejects values greater than 10000 and leaves state unchanged', () => {
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { useSubscriptionStore.setState({ swipesRemaining: 100 }); });
      act(() => { result.current.setSwipesRemaining(10001); });
      expect(result.current.swipesRemaining).toBe(100);
    });
  });

  describe('fetchStatus', () => {
    it('sets all fields from API response on success', async () => {
      const status = makeSubscriptionStatus({ planTier: 'business', swipesRemaining: 300, swipesLimit: 500 });
      mockFetchSubscriptionStatus.mockResolvedValueOnce(status);
      const { result } = renderHook(() => useSubscriptionStore());
      await act(async () => { await result.current.fetchStatus(); });
      expect(result.current.planTier).toBe('business');
      expect(result.current.swipesRemaining).toBe(300);
      expect(result.current.swipesLimit).toBe(500);
      expect(result.current.isFreePlan).toBe(false);
    });

    it('sets isLoaded to true on success', async () => {
      mockFetchSubscriptionStatus.mockResolvedValueOnce(makeSubscriptionStatus());
      const { result } = renderHook(() => useSubscriptionStore());
      await act(async () => { await result.current.fetchStatus(); });
      expect(result.current.isLoaded).toBe(true);
    });

    it('sets isLoaded to true even when the API call fails', async () => {
      mockFetchSubscriptionStatus.mockRejectedValueOnce(new Error('network error'));
      const { result } = renderHook(() => useSubscriptionStore());
      await act(async () => { await result.current.fetchStatus(); });
      expect(result.current.isLoaded).toBe(true);
    });

    it('does not throw when the API call fails', async () => {
      mockFetchSubscriptionStatus.mockRejectedValueOnce(new Error('network error'));
      const { result } = renderHook(() => useSubscriptionStore());
      await expect(
        act(async () => { await result.current.fetchStatus(); }),
      ).resolves.toBeUndefined();
    });

    it('preserves planTier on API failure', async () => {
      mockFetchSubscriptionStatus.mockRejectedValueOnce(new Error('network error'));
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { useSubscriptionStore.setState({ planTier: 'business', isFreePlan: false }); });
      await act(async () => { await result.current.fetchStatus(); });
      expect(result.current.planTier).toBe('business');
    });

    it('sets isFreePlan correctly for business plan from API', async () => {
      mockFetchSubscriptionStatus.mockResolvedValueOnce(makeSubscriptionStatus({ planTier: 'business' }));
      const { result } = renderHook(() => useSubscriptionStore());
      await act(async () => { await result.current.fetchStatus(); });
      expect(result.current.isFreePlan).toBe(false);
    });

    it('sets isFreePlan to true when API returns free plan', async () => {
      mockFetchSubscriptionStatus.mockResolvedValueOnce(
        makeSubscriptionStatus({ planTier: 'free', swipesRemaining: null, swipesLimit: null }),
      );
      const { result } = renderHook(() => useSubscriptionStore());
      act(() => { useSubscriptionStore.setState({ planTier: 'business', isFreePlan: false }); });
      await act(async () => { await result.current.fetchStatus(); });
      expect(result.current.isFreePlan).toBe(true);
    });
  });
});
