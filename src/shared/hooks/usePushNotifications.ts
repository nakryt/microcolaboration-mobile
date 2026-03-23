import { useCallback, useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/useAuthStore';
import { notificationsApi } from '@/shared/api/notifications';
import { getDeviceId, registerForPushNotifications } from '@/shared/services/pushNotifications';

type NotificationData =
  | { type: 'new_match' | 'match'; entityId?: string }
  | { type: 'new_message' | 'chat'; entityId: string }
  | { type: 'new_collaboration' | 'collaboration'; entityId: string }
  | { type: string; entityId?: string };

function navigateFromNotification(
  router: ReturnType<typeof useRouter>,
  data: NotificationData,
): void {
  switch (data.type) {
    case 'new_match':
    case 'match':
      // entityId carries the chatRoomId — navigate directly to chat when available
      if (data.entityId) {
        router.push(`/chat/${data.entityId}` as never);
      } else {
        router.push('/(tabs)/matches' as never);
      }
      break;
    case 'new_message':
    case 'chat':
      if (data.entityId) router.push(`/chat/${data.entityId}` as never);
      break;
    case 'new_collaboration':
    case 'collaboration':
      if (data.entityId) router.push(`/collaborations/${data.entityId}` as never);
      break;
    default:
      router.push('/(tabs)/notifications' as never);
  }
}

/**
 * Manages the full push notification lifecycle:
 * - Registers the Expo push token with the backend when the user is authenticated.
 * - Re-registers on app foreground (tokens can rotate).
 * - Handles notification taps when the app is in background or killed state.
 * - Clears the badge count when the app comes to the foreground.
 *
 * Mount this hook once in the root layout — it has no return value.
 */
export function usePushNotifications(): void {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const registeringRef = useRef(false);
  const lastProcessedNotificationRef = useRef<string | null>(null);

  const registerToken = useCallback(async () => {
    // PN-06: Only register on native mobile platforms.
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;

    if (registeringRef.current) return;
    registeringRef.current = true;
    try {
      const token = await registerForPushNotifications();
      if (!token) return;

      const deviceId = await getDeviceId();
      await notificationsApi.registerDevice({
        token,
        deviceId,
        platform: Platform.OS,
      });
    } catch {
      // Silent fail — will retry on next foreground transition.
    } finally {
      registeringRef.current = false;
    }
  }, []);

  // Register push token when the user becomes authenticated.
  useEffect(() => {
    if (!isAuthenticated) return;
    void registerToken();
  }, [isAuthenticated, registerToken]);

  // PN-08: Single AppState listener for both re-registering token and clearing badge.
  useEffect(() => {
    if (!isAuthenticated) return;

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void registerToken();
        void Notifications.setBadgeCountAsync(0);
      }
    });

    return () => subscription.remove();
  }, [isAuthenticated, registerToken]);

  // Handle notification taps when the app transitions from background/killed state.
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationData | undefined;
      if (!data?.type) return;
      navigateFromNotification(router, data);
    });

    return () => subscription.remove();
  }, [router]);

  // PN-12: Handle the initial notification when the app was opened from a killed state.
  // Track the last processed identifier to avoid duplicate navigation.
  useEffect(() => {
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;
      const identifier = response.notification.request.identifier;
      if (lastProcessedNotificationRef.current === identifier) return;
      lastProcessedNotificationRef.current = identifier;
      const data = response.notification.request.content.data as NotificationData | undefined;
      if (!data?.type) return;
      navigateFromNotification(router, data);
    });
  }, [router]);
}
