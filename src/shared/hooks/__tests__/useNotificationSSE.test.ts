import { renderHook } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { useNotificationSSE } from '../useNotificationSSE';

jest.mock('../useSSE', () => ({
  useSSE: jest.fn(() => ({ isConnected: false, disconnect: jest.fn() })),
}));

let mockIsAuthenticated = true;

jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: jest.fn((selector: (s: { isAuthenticated: boolean }) => unknown) =>
    selector({ isAuthenticated: mockIsAuthenticated }),
  ),
}));

const mockPrependNotification = jest.fn();
const mockSetConnected = jest.fn();

jest.mock('@/stores/useNotificationStore', () => ({
  useNotificationStore: jest.fn((selector: (s: unknown) => unknown) =>
    selector({
      prependNotification: mockPrependNotification,
      setConnected: mockSetConnected,
    }),
  ),
}));

import { useSSE } from '../useSSE';

describe('useNotificationSSE', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsAuthenticated = true;
    // Reset Platform.OS to ios for each test
    Object.defineProperty(Platform, 'OS', { get: () => 'ios', configurable: true });
  });

  it('calls useSSE with correct path and enabled=true when authenticated on native', () => {
    renderHook(() => useNotificationSSE());
    expect(useSSE).toHaveBeenCalledWith(
      '/notifications/stream',
      expect.any(Function),
      expect.objectContaining({ enabled: true }),
    );
  });

  it('passes enabled=false when user is not authenticated', () => {
    mockIsAuthenticated = false;
    renderHook(() => useNotificationSSE());
    expect(useSSE).toHaveBeenCalledWith(
      '/notifications/stream',
      expect.any(Function),
      expect.objectContaining({ enabled: false }),
    );
  });

  it('passes enabled=false when Platform.OS is web', () => {
    Object.defineProperty(Platform, 'OS', { get: () => 'web', configurable: true });
    renderHook(() => useNotificationSSE());
    expect(useSSE).toHaveBeenCalledWith(
      '/notifications/stream',
      expect.any(Function),
      expect.objectContaining({ enabled: false }),
    );
  });

  it('calls setConnected(true) when SSE connects', () => {
    (useSSE as jest.Mock).mockReturnValue({ isConnected: true, disconnect: jest.fn() });
    renderHook(() => useNotificationSSE());
    expect(mockSetConnected).toHaveBeenCalledWith(true);
  });

  it('calls setConnected(false) when SSE disconnects', () => {
    (useSSE as jest.Mock).mockReturnValue({ isConnected: false, disconnect: jest.fn() });
    renderHook(() => useNotificationSSE());
    expect(mockSetConnected).toHaveBeenCalledWith(false);
  });

  it('passes prependNotification as the SSE message handler', () => {
    renderHook(() => useNotificationSSE());
    const [, onMessage] = (useSSE as jest.Mock).mock.calls[0] as [string, unknown];
    expect(onMessage).toBe(mockPrependNotification);
  });
});
