import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/useAuthStore';
import { notificationsApi } from '@/shared/api/notifications';
import { getDeviceId, registerForPushNotifications } from '@/shared/services/pushNotifications';

type NotificationData =
  | { type: 'match'; entityId?: string }
  | { type: 'chat'; entityId: string }
  | { type: 'collaboration'; entityId: string }
  | { type: string; entityId?: string };

function navigateFromNotification(
  router: ReturnType<typeof useRouter>,
  data: NotificationData,
): void {
  switch (data.type) {
    case 'match':
      router.push('/matches' as never);
      break;
    case 'chat':
      if (data.entityId) router.push(`/chat/${data.entityId}` as never);
      break;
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
  // Tracks whether the current session has already registered a token.
  // Reset to false when app comes to foreground so we re-register on token rotation.
  const registeredRef = useRef(false);

  // Register push token when the user becomes authenticated.
  useEffect(() => {
    if (!isAuthenticated || registeredRef.current) return;

    const register = async () => {
      const token = await registerForPushNotifications();
      if (!token) return;

      const deviceId = getDeviceId();
      try {
        await notificationsApi.registerDevice({
          token,
          deviceId,
          platform: Platform.OS,
        });
        registeredRef.current = true;
      } catch {
        // Silent fail — will retry on next foreground transition.
      }
    };

    void register();
  }, [isAuthenticated]);

  // Re-register on app foreground so rotated tokens are always up-to-date.
  useEffect(() => {
    if (!isAuthenticated) return;

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        registeredRef.current = false;
      }
    });

    return () => subscription.remove();
  }, [isAuthenticated]);

  // Handle notification taps when the app transitions from background/killed state.
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationData | undefined;
      if (!data?.type) return;
      navigateFromNotification(router, data);
    });

    return () => subscription.remove();
  }, [router]);

  // Handle the initial notification when the app was opened from a killed state.
  useEffect(() => {
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;
      const data = response.notification.request.content.data as NotificationData | undefined;
      if (!data?.type) return;
      navigateFromNotification(router, data);
    });
  }, [router]);

  // Clear badge count whenever the app comes to the foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void Notifications.setBadgeCountAsync(0);
      }
    });

    return () => subscription.remove();
  }, []);
}
