import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { usePushNotifications } from '../usePushNotifications';

// -- Mocks ------------------------------------------------------------------

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

const mockSetBadgeCountAsync = jest.fn().mockResolvedValue(true);
const mockGetLastNotificationResponseAsync = jest.fn().mockResolvedValue(null);
const mockAddNotificationResponseReceivedListener = jest.fn(() => ({ remove: jest.fn() }));

jest.mock('expo-notifications', () => ({
  setBadgeCountAsync: (...a: unknown[]) => mockSetBadgeCountAsync(...a),
  getLastNotificationResponseAsync: () => mockGetLastNotificationResponseAsync(),
  addNotificationResponseReceivedListener: (...a: unknown[]) =>
    mockAddNotificationResponseReceivedListener(...a),
}));

const mockAppStateListeners: Array<(state: string) => void> = [];
const mockAppStateRemove = jest.fn();
jest.mock('react-native', () => {
  const rn = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    ...rn,
    Platform: { ...rn.Platform, OS: 'ios' },
    AppState: {
      addEventListener: (_: string, cb: (state: string) => void) => {
        mockAppStateListeners.push(cb);
        return { remove: mockAppStateRemove };
      },
    },
  };
});

const mockRegisterForPushNotifications = jest.fn<Promise<string | null>, []>();
const mockGetDeviceId = jest.fn<Promise<string>, []>().mockResolvedValue('device-123');
jest.mock('@/shared/services/pushNotifications', () => ({
  registerForPushNotifications: () => mockRegisterForPushNotifications(),
  getDeviceId: () => mockGetDeviceId(),
}));

const mockRegisterDevice = jest.fn().mockResolvedValue(undefined);
jest.mock('@/shared/api/notifications', () => ({
  notificationsApi: { registerDevice: (...a: unknown[]) => mockRegisterDevice(...a) },
}));

const mockUseAuthStore = jest.fn(() => true);
jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: (sel: (s: { isAuthenticated: boolean }) => unknown) =>
    sel({ isAuthenticated: mockUseAuthStore() }),
}));

// ---------------------------------------------------------------------------

describe('usePushNotifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAppStateListeners.length = 0;
    mockRegisterForPushNotifications.mockResolvedValue('expo-push-token-abc');
  });

  it('registers token when authenticated', async () => {
    mockUseAuthStore.mockReturnValue(true);
    renderHook(() => usePushNotifications());
    await waitFor(() => expect(mockRegisterDevice).toHaveBeenCalledTimes(1));
    expect(mockRegisterDevice).toHaveBeenCalledWith(
      expect.objectContaining({ token: 'expo-push-token-abc', platform: 'ios' }),
    );
  });

  it('does not register token when unauthenticated', async () => {
    mockUseAuthStore.mockReturnValue(false);
    renderHook(() => usePushNotifications());
    // Give effects time to run
    await act(async () => {});
    expect(mockRegisterDevice).not.toHaveBeenCalled();
  });

  it('skips registration when token is null', async () => {
    mockRegisterForPushNotifications.mockResolvedValue(null);
    renderHook(() => usePushNotifications());
    await act(async () => {});
    expect(mockRegisterDevice).not.toHaveBeenCalled();
  });

  it('clears badge and re-registers on app foreground', async () => {
    mockUseAuthStore.mockReturnValue(true);
    renderHook(() => usePushNotifications());

    await waitFor(() => expect(mockRegisterDevice).toHaveBeenCalledTimes(1));
    mockRegisterDevice.mockClear();

    // Simulate coming to foreground
    await act(async () => {
      for (const listener of mockAppStateListeners) listener('active');
    });

    await waitFor(() => expect(mockSetBadgeCountAsync).toHaveBeenCalledWith(0));
    expect(mockRegisterDevice).toHaveBeenCalled();
  });

  it('navigates to matches screen on match notification tap', async () => {
    let capturedListener: ((r: unknown) => void) | undefined;
    mockAddNotificationResponseReceivedListener.mockImplementation((cb: (r: unknown) => void) => {
      capturedListener = cb;
      return { remove: jest.fn() };
    });

    renderHook(() => usePushNotifications());
    await act(async () => {});

    expect(capturedListener).toBeDefined();
    act(() => {
      capturedListener!({
        notification: { request: { content: { data: { type: 'match' } } } },
      });
    });

    expect(mockPush).toHaveBeenCalledWith('/matches');
  });

  it('navigates to chat room on chat notification tap', async () => {
    let capturedListener: ((r: unknown) => void) | undefined;
    mockAddNotificationResponseReceivedListener.mockImplementation((cb: (r: unknown) => void) => {
      capturedListener = cb;
      return { remove: jest.fn() };
    });

    renderHook(() => usePushNotifications());
    await act(async () => {});

    act(() => {
      capturedListener!({
        notification: { request: { content: { data: { type: 'chat', entityId: 'room-1' } } } },
      });
    });

    expect(mockPush).toHaveBeenCalledWith('/chat/room-1');
  });

  it('handles last notification from killed state', async () => {
    mockGetLastNotificationResponseAsync.mockResolvedValue({
      notification: {
        request: {
          identifier: 'notif-1',
          content: { data: { type: 'collaboration', entityId: 'collab-99' } },
        },
      },
    });

    renderHook(() => usePushNotifications());
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/collaborations/collab-99'));
  });

  it('does not navigate twice for same notification identifier', async () => {
    const response = {
      notification: {
        request: {
          identifier: 'notif-dup',
          content: { data: { type: 'match' } },
        },
      },
    };
    mockGetLastNotificationResponseAsync.mockResolvedValue(response);

    const { rerender } = renderHook(() => usePushNotifications());
    await waitFor(() => expect(mockPush).toHaveBeenCalledTimes(1));

    rerender({});
    await act(async () => {});
    expect(mockPush).toHaveBeenCalledTimes(1); // still 1, not 2
  });

  it('does not throw when notification data has no type', async () => {
    mockGetLastNotificationResponseAsync.mockResolvedValue({
      notification: {
        request: {
          identifier: 'notif-notype',
          content: { data: {} },
        },
      },
    });

    expect(() => renderHook(() => usePushNotifications())).not.toThrow();
  });
});
