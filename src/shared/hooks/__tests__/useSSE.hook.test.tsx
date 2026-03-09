/**
 * useSSE hook integration tests — jest-expo environment (React rendering).
 * Uses renderHook to verify the enabled=false guard and isConnected state.
 */

jest.mock('@/shared/api/token', () => ({
  getToken: jest.fn(),
  getRefreshToken: jest.fn(),
  setToken: jest.fn(),
  clearTokens: jest.fn(),
}));

jest.mock('@/shared/config/env', () => ({
  ENV: { API_URL: 'http://localhost:3001' },
}));

import { renderHook, act } from '@testing-library/react-native';
import { useSSE } from '../useSSE';
import { getToken } from '@/shared/api/token';

const mockGetToken = getToken as jest.MockedFunction<typeof getToken>;

describe('useSSE hook — enabled=false guard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does not call getToken or fetch when enabled=false', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      body: null,
      headers: new Headers(),
    } as unknown as Response);

    const { result } = renderHook(() =>
      useSSE('/test-path', jest.fn(), { enabled: false }),
    );

    // Flush any pending microtasks
    await act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });

    expect(mockGetToken).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.current.isConnected).toBe(false);

    fetchSpy.mockRestore();
  });

  it('starts disconnected when enabled=true but getToken rejects', async () => {
    mockGetToken.mockRejectedValueOnce(new Error('storage error'));

    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 500,
      body: null,
      headers: new Headers(),
    } as unknown as Response);

    const { result } = renderHook(() =>
      useSSE('/test-path', jest.fn(), { enabled: true }),
    );

    await act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 50));
    });

    expect(result.current.isConnected).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });

  it('disconnect() sets isConnected to false', async () => {
    mockGetToken.mockResolvedValue(null);

    const fetchSpy = jest.spyOn(global, 'fetch').mockReturnValue(
      new Promise(() => { /* never resolves */ }),
    );

    const { result } = renderHook(() =>
      useSSE('/test-path', jest.fn(), { enabled: false }),
    );

    act(() => {
      result.current.disconnect();
    });

    expect(result.current.isConnected).toBe(false);

    fetchSpy.mockRestore();
  });
});
