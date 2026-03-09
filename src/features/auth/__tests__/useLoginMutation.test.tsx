import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLoginMutation } from '../queries/useLoginMutation';

const mockLogin = jest.fn();
jest.mock('../services/auth.service', () => ({
  authService: { login: (...args: unknown[]) => mockLogin(...args) },
}));

const mockSetUser = jest.fn();
jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const store = { setUser: mockSetUser };
    return selector ? selector(store) : store;
  },
}));

jest.mock('@/shared/api/token', () => ({
  setToken: jest.fn().mockResolvedValue(undefined),
}));

const mockShow = jest.fn();
jest.mock('@/stores/useToastStore', () => ({
  useToastStore: (selector?: (s: object) => unknown) => {
    const store = { show: mockShow };
    return selector ? selector(store) : store;
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe('useLoginMutation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls authService.login with credentials', async () => {
    mockLogin.mockResolvedValue({ ok: false, error: 'Invalid' });
    const { result } = renderHook(() => useLoginMutation(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ email: 'a@b.com', password: 'Pass1234' });
    });
    expect(mockLogin).toHaveBeenCalledWith({ email: 'a@b.com', password: 'Pass1234' });
  });

  it('calls setUser on success', async () => {
    const user = { id: '1', email: 'a@b.com', name: null, businessId: null, hasCompletedOnboarding: false };
    mockLogin.mockResolvedValue({ ok: true, data: { accessToken: 'tok', refreshToken: 'ref', user } });
    const { result } = renderHook(() => useLoginMutation(), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ email: 'a@b.com', password: 'Pass1234' });
    });
    expect(mockSetUser).toHaveBeenCalledWith(user);
  });

  it('shows toast on network error', async () => {
    mockLogin.mockRejectedValue(new Error('Network'));
    const { result } = renderHook(() => useLoginMutation(), { wrapper });
    await act(async () => {
      try { await result.current.mutateAsync({ email: 'a@b.com', password: 'Pass1234' }); } catch {}
    });
    expect(mockShow).toHaveBeenCalledWith(expect.any(String), 'error');
  });
});
