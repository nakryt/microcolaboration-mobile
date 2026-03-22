import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDashboardSummary } from '../queries/useDashboardSummary';
import type { DashboardSummary } from '../types/dashboard.types';

const mockGetDashboardSummary = jest.fn<Promise<DashboardSummary>, []>();

jest.mock('../services/dashboard.service', () => ({
  dashboardService: {
    getDashboardSummary: () => mockGetDashboardSummary(),
  },
}));

jest.mock('@/shared/api/queryKeys', () => ({
  queryKeys: {
    dashboard: {
      summary: () => ['dashboard', 'summary'],
    },
  },
}));

const createWrapper = () => {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
};

const MOCK_SUMMARY: DashboardSummary = {
  activeCollaborations: 3,
  totalMatches: 12,
  pendingVouchers: 1,
  recentMatches: [],
  activeCollabs: [],
};

describe('useDashboardSummary', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns loading state initially', () => {
    mockGetDashboardSummary.mockResolvedValue(MOCK_SUMMARY);
    const { result } = renderHook(() => useDashboardSummary(), { wrapper: createWrapper() });
    expect(result.current.isLoading).toBe(true);
  });

  it('returns summary data on success', async () => {
    mockGetDashboardSummary.mockResolvedValue(MOCK_SUMMARY);
    const { result } = renderHook(() => useDashboardSummary(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(MOCK_SUMMARY);
  });

  it('returns error state on failure', async () => {
    mockGetDashboardSummary.mockRejectedValue(new Error('network error'));
    const { result } = renderHook(() => useDashboardSummary(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it('calls dashboardService.getDashboardSummary', async () => {
    mockGetDashboardSummary.mockResolvedValue(MOCK_SUMMARY);
    renderHook(() => useDashboardSummary(), { wrapper: createWrapper() });
    await waitFor(() => expect(mockGetDashboardSummary).toHaveBeenCalledTimes(1));
  });
});
