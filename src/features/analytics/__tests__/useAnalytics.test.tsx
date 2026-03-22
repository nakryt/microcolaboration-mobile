import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ─── Mock analyticsApi ────────────────────────────────────────────────────────

const mockGetDashboardStats = jest.fn();

jest.mock('@/shared/api/analytics', () => ({
  analyticsApi: {
    getDashboardStats: (...args: unknown[]) => mockGetDashboardStats(...args),
  },
}));

jest.mock('@/shared/api/queryKeys', () => ({
  queryKeys: {
    analytics: {
      dashboard: (days: number) => ['analytics', 'dashboard', days],
    },
  },
}));

// ─── Hook under test ──────────────────────────────────────────────────────────

import { useAnalytics } from '../queries/useAnalytics';

// ─── Wrapper factory ──────────────────────────────────────────────────────────

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MOCK_STATS = {
  totalCollaborations: 10,
  activeCollaborations: 3,
  totalPartners: 7,
  incomingReferrals: 20,
  outgoingReferrals: 15,
  conversions: 4,
  conversionRate: 20.0,
  estimatedRevenue: 1500,
  dailyStats: [],
  topPartners: [],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

beforeEach(() => jest.clearAllMocks());

describe('useAnalytics', () => {
  describe('successful fetch', () => {
    it('returns data after a successful fetch for period 30', async () => {
      mockGetDashboardStats.mockResolvedValue(MOCK_STATS);

      const { result } = renderHook(() => useAnalytics(30), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(MOCK_STATS);
    });

    it('calls getDashboardStats with the provided period', async () => {
      mockGetDashboardStats.mockResolvedValue(MOCK_STATS);

      const { result } = renderHook(() => useAnalytics(90), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockGetDashboardStats).toHaveBeenCalledWith(90);
    });

    it('starts in loading state before data arrives', () => {
      mockGetDashboardStats.mockReturnValue(new Promise(() => {}));

      const { result } = renderHook(() => useAnalytics(30), { wrapper: createWrapper() });

      expect(result.current.isLoading).toBe(true);
    });
  });

  describe('error handling', () => {
    it('transitions to error state when the API call rejects', async () => {
      mockGetDashboardStats.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAnalytics(30), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toBeInstanceOf(Error);
    });
  });

  describe('query key isolation', () => {
    it('uses separate cache entries for period 30 and period 90', async () => {
      mockGetDashboardStats
        .mockResolvedValueOnce({ ...MOCK_STATS, totalCollaborations: 5 })
        .mockResolvedValueOnce({ ...MOCK_STATS, totalCollaborations: 20 });

      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      const Wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result: result30 } = renderHook(() => useAnalytics(30), { wrapper: Wrapper });
      const { result: result90 } = renderHook(() => useAnalytics(90), { wrapper: Wrapper });

      await waitFor(() => {
        expect(result30.current.isSuccess).toBe(true);
        expect(result90.current.isSuccess).toBe(true);
      });

      expect(result30.current.data?.totalCollaborations).toBe(5);
      expect(result90.current.data?.totalCollaborations).toBe(20);
    });
  });
});
