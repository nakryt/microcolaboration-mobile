import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ─── Mock discoverService ─────────────────────────────────────────────────────

const mockGetCandidates = jest.fn();

jest.mock('../services/discover.service', () => ({
  discoverService: {
    getCandidates: (...args: unknown[]) => mockGetCandidates(...args),
  },
}));

jest.mock('@/shared/api/queryKeys', () => ({
  queryKeys: {
    discover: {
      candidates: () => ['discover', 'candidates'],
    },
  },
}));

// ─── Hook under test ──────────────────────────────────────────────────────────

import { useCandidates } from '../queries/useCandidates';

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

const CANDIDATE = {
  id: 'biz-1',
  name: 'Bakery Co',
  logo: 'https://example.com/logo.png',
  category: { name: 'food', icon: null, color: null },
  city: 'Kyiv',
  distanceKm: 2.5,
  matchScore: 88,
  matchReasons: ['same category'],
  collabTypes: ['discount'],
};

const PAGE_1_RESPONSE = {
  candidates: [CANDIDATE],
  hasMore: true,
};

const PAGE_2_RESPONSE = {
  candidates: [{ ...CANDIDATE, id: 'biz-2', name: 'Coffee Shop' }],
  hasMore: false,
};

// ─── Tests ────────────────────────────────────────────────────────────────────

beforeEach(() => jest.clearAllMocks());

describe('useCandidates', () => {
  describe('initial fetch', () => {
    it('fetches the first page on mount', async () => {
      mockGetCandidates.mockResolvedValue(PAGE_1_RESPONSE);

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockGetCandidates).toHaveBeenCalledWith(1);
      expect(result.current.data?.pages).toHaveLength(1);
      expect(result.current.data?.pages[0].candidates).toHaveLength(1);
    });

    it('exposes the candidates from the first page', async () => {
      mockGetCandidates.mockResolvedValue(PAGE_1_RESPONSE);

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.pages[0].candidates[0].name).toBe('Bakery Co');
    });

    it('starts in loading state', () => {
      mockGetCandidates.mockReturnValue(new Promise(() => {}));

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      expect(result.current.isLoading).toBe(true);
    });
  });

  describe('pagination — hasNextPage', () => {
    it('sets hasNextPage to true when the page reports hasMore: true', async () => {
      mockGetCandidates.mockResolvedValue(PAGE_1_RESPONSE);

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.hasNextPage).toBe(true);
    });

    it('sets hasNextPage to false when the page reports hasMore: false', async () => {
      mockGetCandidates.mockResolvedValue(PAGE_2_RESPONSE);

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.hasNextPage).toBe(false);
    });
  });

  describe('error handling', () => {
    it('transitions to error state when the service throws', async () => {
      mockGetCandidates.mockRejectedValue(new Error('API error'));

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toBeInstanceOf(Error);
    });
  });

  describe('empty results', () => {
    it('handles an empty candidates array without crashing', async () => {
      mockGetCandidates.mockResolvedValue({ candidates: [], hasMore: false });

      const { result } = renderHook(() => useCandidates(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.pages[0].candidates).toHaveLength(0);
      expect(result.current.hasNextPage).toBe(false);
    });
  });
});
