import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLogoutMutation } from '../queries/useLogoutMutation';

const mockServerLogout = jest.fn();
jest.mock('../services/auth.service', () => ({
  authService: { serverLogout: (...args: unknown[]) => mockServerLogout(...args) },
}));

const mockLogout = jest.fn().mockResolvedValue(undefined);
jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const store = { logout: mockLogout };
    return selector ? selector(store) : store;
  },
}));

jest.mock('@/shared/api/token', () => ({
  getRefreshToken: jest.fn().mockResolvedValue('refresh-token'),
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe('useLogoutMutation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls serverLogout with refreshToken', async () => {
    mockServerLogout.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useLogoutMutation(), { wrapper });
    await act(async () => { await result.current.mutateAsync(); });
    expect(mockServerLogout).toHaveBeenCalledWith('refresh-token');
  });

  it('still calls local logout even if server logout fails', async () => {
    mockServerLogout.mockRejectedValue(new Error('Server error'));
    const { result } = renderHook(() => useLogoutMutation(), { wrapper });
    await act(async () => { await result.current.mutateAsync(); });
    expect(mockLogout).toHaveBeenCalled();
  });

  it('clears local state on successful logout', async () => {
    mockServerLogout.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useLogoutMutation(), { wrapper });
    await act(async () => { await result.current.mutateAsync(); });
    expect(mockLogout).toHaveBeenCalled();
  });
});
