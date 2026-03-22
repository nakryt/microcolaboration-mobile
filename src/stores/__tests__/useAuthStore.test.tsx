import { act, renderHook } from '@testing-library/react-native';
import { useAuthStore } from '../useAuthStore';
import type { AuthUser } from '@/shared/types/auth';

const mockClearTokens = jest.fn();
const mockUnregisterDevice = jest.fn();
const mockGetDeviceId = jest.fn().mockResolvedValue('device-123');

jest.mock('@/shared/lib/storage', () => ({
  mmkvStorage: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('@/shared/api/token', () => ({
  clearTokens: (...args: unknown[]) => mockClearTokens(...args),
}));

jest.mock('@/shared/api/notifications', () => ({
  notificationsApi: {
    unregisterDevice: (...args: unknown[]) => mockUnregisterDevice(...args),
  },
}));

jest.mock('@/shared/services/pushNotifications', () => ({
  getDeviceId: (...args: unknown[]) => mockGetDeviceId(...args),
}));

const INITIAL_STATE = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

const TEST_USER: AuthUser = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  businessId: null,
  hasCompletedOnboarding: false,
};

describe('useAuthStore', () => {
  beforeEach(() => {
    act(() => {
      useAuthStore.setState({ ...INITIAL_STATE });
    });
    jest.clearAllMocks();
    mockGetDeviceId.mockResolvedValue('device-123');
  });

  describe('initial state', () => {
    it('has user as null', () => {
      const { result } = renderHook(() => useAuthStore());
      expect(result.current.user).toBeNull();
    });

    it('has isAuthenticated as false', () => {
      const { result } = renderHook(() => useAuthStore());
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('has isLoading as true', () => {
      const { result } = renderHook(() => useAuthStore());
      expect(result.current.isLoading).toBe(true);
    });
  });

  describe('setUser', () => {
    it('sets the user on state', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      expect(result.current.user).toEqual(TEST_USER);
    });

    it('sets isAuthenticated to true', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('sets isLoading to false', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('clearUser', () => {
    it('resets user to null', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      act(() => { result.current.clearUser(); });
      expect(result.current.user).toBeNull();
    });

    it('resets isAuthenticated to false', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      act(() => { result.current.clearUser(); });
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('sets isLoading to false', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      act(() => { result.current.clearUser(); });
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('setLoading', () => {
    it('sets isLoading to false', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setLoading(false); });
      expect(result.current.isLoading).toBe(false);
    });

    it('sets isLoading to true', () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { useAuthStore.setState({ isLoading: false }); });
      act(() => { result.current.setLoading(true); });
      expect(result.current.isLoading).toBe(true);
    });
  });

  describe('logout', () => {
    it('calls getDeviceId to retrieve the device identifier', async () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(mockGetDeviceId).toHaveBeenCalledTimes(1);
    });

    it('calls unregisterDevice with the device id', async () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(mockUnregisterDevice).toHaveBeenCalledWith('device-123');
    });

    it('calls clearTokens', async () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(mockClearTokens).toHaveBeenCalledTimes(1);
    });

    it('sets user to null after logout', async () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(result.current.user).toBeNull();
    });

    it('sets isAuthenticated to false after logout', async () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('sets isLoading to false after logout', async () => {
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(result.current.isLoading).toBe(false);
    });

    it('still calls clearTokens when unregisterDevice throws', async () => {
      mockUnregisterDevice.mockRejectedValueOnce(new Error('network error'));
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(mockClearTokens).toHaveBeenCalledTimes(1);
    });

    it('still clears state when unregisterDevice throws', async () => {
      mockUnregisterDevice.mockRejectedValueOnce(new Error('network error'));
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('still clears state when getDeviceId throws', async () => {
      mockGetDeviceId.mockRejectedValueOnce(new Error('push service unavailable'));
      const { result } = renderHook(() => useAuthStore());
      act(() => { result.current.setUser(TEST_USER); });
      await act(async () => { await result.current.logout(); });
      expect(mockClearTokens).toHaveBeenCalledTimes(1);
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('does not throw when logout is called without an authenticated user', async () => {
      const { result } = renderHook(() => useAuthStore());
      await expect(
        act(async () => { await result.current.logout(); }),
      ).resolves.toBeUndefined();
    });
  });
});
