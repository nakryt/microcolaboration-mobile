import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { useSwipe } from '../queries/useSwipe';
import { discoverService } from '../services/discover.service';

jest.mock('../services/discover.service', () => ({
  discoverService: {
    swipe: jest.fn(),
  },
}));

function makeWrapper(queryClient: QueryClient) {
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useSwipe', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    jest.clearAllMocks();
  });

  it('calls discoverService.swipe with the correct payload', async () => {
    const mockSwipe = discoverService.swipe as jest.Mock;
    mockSwipe.mockResolvedValue({ matched: false });

    const { result } = renderHook(() => useSwipe(), {
      wrapper: makeWrapper(queryClient),
    });

    result.current.mutate({ targetBusinessId: 'biz-1', direction: 'RIGHT' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockSwipe).toHaveBeenCalledWith({
      targetBusinessId: 'biz-1',
      direction: 'RIGHT',
    });
  });

  it('exposes error when mutation fails', async () => {
    const mockSwipe = discoverService.swipe as jest.Mock;
    mockSwipe.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useSwipe(), {
      wrapper: makeWrapper(queryClient),
    });

    result.current.mutate({ targetBusinessId: 'biz-2', direction: 'LEFT' });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toEqual(new Error('Network error'));
  });

  it('returns matched=true in data when service says matched', async () => {
    const mockSwipe = discoverService.swipe as jest.Mock;
    mockSwipe.mockResolvedValue({ matched: true, matchId: 'match-abc', partnerName: 'Café' });

    const { result } = renderHook(() => useSwipe(), {
      wrapper: makeWrapper(queryClient),
    });

    result.current.mutate({ targetBusinessId: 'biz-3', direction: 'SUPER' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toMatchObject({ matched: true, matchId: 'match-abc' });
  });
});
