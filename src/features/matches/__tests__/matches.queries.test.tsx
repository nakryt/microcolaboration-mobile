import React from 'react';
import { renderHook, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMatches } from '../queries/useMatches';
import { useMatchDetail } from '../queries/useMatchDetail';
import { useCollabTemplates } from '../queries/useCollabTemplates';
import type { Match, MatchDetail, CollabTemplate } from '../types/match.types';

// ---------------------------------------------------------------------------
// Service mock
// All three queries delegate to matchesService, so mock the whole module.
// ---------------------------------------------------------------------------
const mockGetMatches = jest.fn();
const mockGetMatchDetail = jest.fn();
const mockGetCollabTemplates = jest.fn();

jest.mock('../services/matches.service', () => ({
  matchesService: {
    getMatches: (...args: unknown[]) => mockGetMatches(...args),
    getMatchDetail: (...args: unknown[]) => mockGetMatchDetail(...args),
    getCollabTemplates: (...args: unknown[]) => mockGetCollabTemplates(...args),
  },
}));

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const MATCH_FIXTURE: Match = {
  id: 'match-001',
  partnerId: 'partner-abc',
  partnerName: 'Флористика Сонях',
  partnerLogo: null,
  score: 87,
  matchedAt: '2026-03-01T10:00:00.000Z',
};

const MATCH_DETAIL_FIXTURE: MatchDetail = {
  id: 'match-001',
  partner: {
    id: 'partner-abc',
    name: 'Флористика Сонях',
    logo: null,
    description: 'Крафтові букети',
    city: 'Kyiv',
    location: null,
    instagramHandle: '@soniah',
    website: null,
    category: 'Флористика',
    collabTypes: ['cross-promo'],
  },
  score: 87,
  matchReasons: ['Схожа аудиторія', 'Суміжна ніша'],
  matchedAt: '2026-03-01T10:00:00.000Z',
  chatRoomId: null,
};

const COLLAB_TEMPLATE_FIXTURE: CollabTemplate[] = [
  { id: 'tpl-1', name: 'Cross-promo', type: 'cross-promo' },
  { id: 'tpl-2', name: 'Спільна акція', type: 'joint-promo' },
];

// ---------------------------------------------------------------------------
// Wrapper factory — fresh QueryClient per describe block for isolation
// ---------------------------------------------------------------------------
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

// ---------------------------------------------------------------------------
// useMatches
// ---------------------------------------------------------------------------
describe('useMatches', () => {
  const wrapper = createWrapper();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns data on successful fetch', async () => {
    mockGetMatches.mockResolvedValueOnce([MATCH_FIXTURE]);

    const { result } = renderHook(() => useMatches(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([MATCH_FIXTURE]);
  });

  it('is in loading state before the request resolves', () => {
    mockGetMatches.mockReturnValueOnce(new Promise(() => {})); // never resolves

    const { result } = renderHook(() => useMatches(), { wrapper });

    expect(result.current.isLoading).toBe(true);
  });

  it('transitions to error state when the service throws', async () => {
    mockGetMatches.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useMatches(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(Error);
    expect((result.current.error as Error).message).toBe('Network error');
  });

  it('returns an empty array when the API responds with no matches', async () => {
    mockGetMatches.mockResolvedValueOnce([]);

    const { result } = renderHook(() => useMatches(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([]);
  });

  it('calls the service exactly once on mount', async () => {
    mockGetMatches.mockResolvedValueOnce([MATCH_FIXTURE]);

    const { result } = renderHook(() => useMatches(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockGetMatches).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// useMatchDetail
// ---------------------------------------------------------------------------
describe('useMatchDetail', () => {
  const wrapper = createWrapper();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns detail data on successful fetch', async () => {
    mockGetMatchDetail.mockResolvedValueOnce(MATCH_DETAIL_FIXTURE);

    const { result } = renderHook(() => useMatchDetail('partner-abc'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(MATCH_DETAIL_FIXTURE);
  });

  it('calls the service with the provided businessId', async () => {
    mockGetMatchDetail.mockResolvedValueOnce(MATCH_DETAIL_FIXTURE);

    const { result } = renderHook(() => useMatchDetail('partner-abc'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockGetMatchDetail).toHaveBeenCalledWith('partner-abc');
  });

  it('is disabled (fetchStatus idle) when businessId is an empty string', async () => {
    const { result } = renderHook(() => useMatchDetail(''), { wrapper });

    // Give React Query a tick to settle
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockGetMatchDetail).not.toHaveBeenCalled();
  });

  it('transitions to error state when the service throws', async () => {
    mockGetMatchDetail.mockRejectedValueOnce(new Error('Not found'));

    const { result } = renderHook(() => useMatchDetail('partner-xyz'), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect((result.current.error as Error).message).toBe('Not found');
  });

  it('includes matchReasons in the returned detail', async () => {
    mockGetMatchDetail.mockResolvedValueOnce(MATCH_DETAIL_FIXTURE);

    const { result } = renderHook(() => useMatchDetail('partner-abc'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.matchReasons).toEqual(['Схожа аудиторія', 'Суміжна ніша']);
  });
});

// ---------------------------------------------------------------------------
// useCollabTemplates
// ---------------------------------------------------------------------------
describe('useCollabTemplates', () => {
  const wrapper = createWrapper();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns template list on successful fetch', async () => {
    mockGetCollabTemplates.mockResolvedValueOnce(COLLAB_TEMPLATE_FIXTURE);

    const { result } = renderHook(() => useCollabTemplates(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(COLLAB_TEMPLATE_FIXTURE);
    expect(result.current.data).toHaveLength(2);
  });

  it('returns an empty array when no templates are available', async () => {
    mockGetCollabTemplates.mockResolvedValueOnce([]);

    const { result } = renderHook(() => useCollabTemplates(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([]);
  });

  it('transitions to error state when the service throws', async () => {
    mockGetCollabTemplates.mockRejectedValueOnce(new Error('Server error'));

    const { result } = renderHook(() => useCollabTemplates(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect((result.current.error as Error).message).toBe('Server error');
  });

  it('calls the service exactly once on mount', async () => {
    mockGetCollabTemplates.mockResolvedValueOnce(COLLAB_TEMPLATE_FIXTURE);

    const { result } = renderHook(() => useCollabTemplates(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockGetCollabTemplates).toHaveBeenCalledTimes(1);
  });

  it('each template has id, name, and type fields', async () => {
    mockGetCollabTemplates.mockResolvedValueOnce(COLLAB_TEMPLATE_FIXTURE);

    const { result } = renderHook(() => useCollabTemplates(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    result.current.data?.forEach((tpl) => {
      expect(tpl).toHaveProperty('id');
      expect(tpl).toHaveProperty('name');
      expect(tpl).toHaveProperty('type');
    });
  });
});
