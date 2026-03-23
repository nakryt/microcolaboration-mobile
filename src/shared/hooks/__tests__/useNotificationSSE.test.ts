import { renderHook } from '@testing-library/react-native';
import { useNotificationSSE } from '../useNotificationSSE';

jest.mock('../useSSE', () => ({
  useSSE: jest.fn(() => ({ isConnected: false, disconnect: jest.fn() })),
}));

jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: jest.fn((selector: (s: { isAuthenticated: boolean }) => unknown) =>
    selector({ isAuthenticated: true }),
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
  });

  it('calls useSSE with correct path and enabled flag', () => {
    renderHook(() => useNotificationSSE());
    expect(useSSE).toHaveBeenCalledWith(
      '/notifications/stream',
      expect.any(Function),
      expect.objectContaining({ enabled: true }),
    );
  });

  it('calls setConnected when isConnected changes', () => {
    (useSSE as jest.Mock).mockReturnValue({ isConnected: true, disconnect: jest.fn() });
    renderHook(() => useNotificationSSE());
    expect(mockSetConnected).toHaveBeenCalledWith(true);
  });
});
