import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useCompleteOnboarding } from '../queries/useCompleteOnboarding';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockApiCall = jest.fn();
jest.mock('@/shared/api/client', () => ({
  apiCall: (...args: unknown[]) => mockApiCall(...args),
}));

const mockSetUser = jest.fn();
jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: {
    getState: () => ({ setUser: mockSetUser }),
  },
}));

const mockUser = { id: 'u1', email: 'a@b.com', hasCompletedOnboarding: true };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: qc }, children);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useCompleteOnboarding', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockApiCall
      .mockResolvedValueOnce({ ok: true, data: undefined }) // POST /onboarding
      .mockResolvedValueOnce({ ok: true, data: { user: mockUser } }); // GET /users/profile
  });

  it('posts to /businesses/me/onboarding and refreshes profile', async () => {
    const { result } = renderHook(() => useCompleteOnboarding(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({
        step1: { name: 'Кафе', description: 'Опис', categoryId: 'cat-1' },
        step2: { location: 'вул. Хрещатик 1', city: 'Київ', latitude: 50.45, longitude: 30.52 },
        step3: null,
        step4: null,
        step5: null,
        step6: null,
        step7: null,
      });
    });

    expect(mockApiCall).toHaveBeenCalledWith(
      '/businesses/me/onboarding',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(mockSetUser).toHaveBeenCalledWith(mockUser);
  });

  it('includes null for cleared optional fields in payload', async () => {
    const { result } = renderHook(() => useCompleteOnboarding(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({
        step1: { name: 'Кафе', description: undefined, categoryId: undefined },
        step2: { location: 'вул. Хрещатик 1', city: 'Київ', latitude: 50.45, longitude: 30.52 },
        step3: { priceRange: undefined, averageCheckCents: undefined, audienceSize: undefined },
        step4: { instagramHandle: undefined, instagramFollowers: undefined, website: undefined, phone: undefined },
        step5: null,
        step6: null,
        step7: null,
      });
    });

    const [, options] = mockApiCall.mock.calls[0];
    const body = options.body as Record<string, unknown>;
    // Optional fields should be null (not omitted) so backend can clear them
    expect(body.description).toBeNull();
    expect(body.categoryId).toBeNull();
    expect(body.priceRange).toBeNull();
    expect(body.instagramHandle).toBeNull();
  });

  it('throws when API returns an error', async () => {
    mockApiCall
      .mockReset()
      .mockResolvedValueOnce({ ok: false, error: 'Validation failed' });

    const { result } = renderHook(() => useCompleteOnboarding(), { wrapper: createWrapper() });

    await act(async () => {
      await expect(
        result.current.mutateAsync({
          step1: { name: 'Кафе' },
          step2: null,
          step3: null,
          step4: null,
          step5: null,
          step6: null,
          step7: null,
        }),
      ).rejects.toThrow('Validation failed');
    });
  });

  it('is in idle state initially', () => {
    const { result } = renderHook(() => useCompleteOnboarding(), { wrapper: createWrapper() });
    expect(result.current.isPending).toBe(false);
  });

  it('returns updated user on success', async () => {
    const { result } = renderHook(() => useCompleteOnboarding(), { wrapper: createWrapper() });
    let returnedUser: unknown;

    await act(async () => {
      returnedUser = await result.current.mutateAsync({
        step1: { name: 'Кафе' },
        step2: null,
        step3: null,
        step4: null,
        step5: null,
        step6: null,
        step7: null,
      });
    });

    await waitFor(() => expect(returnedUser).toEqual(mockUser));
  });
});
