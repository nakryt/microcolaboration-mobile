import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/useAuthStore';

type NotificationData =
  | { type: 'new_match' | 'match'; entityId?: string }
  | { type: 'new_message' | 'chat'; entityId: string }
  | { type: 'new_collaboration' | 'collaboration'; entityId: string }
  | { type: string; entityId?: string };

// SA-P1-3: Validate entityId to prevent route injection from malicious push payloads.
const SAFE_ENTITY_ID = /^[a-zA-Z0-9_-]+$/;

function isValidEntityId(id: unknown): id is string {
  return typeof id === 'string' && id.length > 0 && SAFE_ENTITY_ID.test(id);
}

function navigateFromNotification(
  router: ReturnType<typeof useRouter>,
  data: NotificationData,
): void {
  switch (data.type) {
    case 'new_match':
    case 'match':
      router.push('/(tabs)/matches' as never);
      break;
    case 'new_message':
    case 'chat':
      if (isValidEntityId(data.entityId)) router.push(`/chat/${data.entityId}` as never);
      break;
    case 'new_collaboration':
    case 'collaboration':
      if (isValidEntityId(data.entityId)) router.push(`/collaborations/${data.entityId}` as never);
      break;
    default:
      router.push('/(tabs)/notifications' as never);
  }
}

/**
 * Handles push notification tap navigation and badge clearing.
 * Token registration is intentionally NOT done here — it is handled by
 * usePushPrompt() in the tabs layout after the user grants consent via
 * the soft-prompt flow.
 *
 * Mount this hook once in the root layout — it has no return value.
 */
export function usePushNotifications(): void {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const lastProcessedNotificationRef = useRef<string | null>(null);

  // Clear badge count whenever the app comes to the foreground.
  useEffect(() => {
    if (!isAuthenticated) return;

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void Notifications.setBadgeCountAsync(0);
      }
    });

    return () => subscription.remove();
  }, [isAuthenticated]);

  // Handle notification taps when the app transitions from background/killed state.
  // CR-PP10: Guard navigation with isAuthenticated to prevent routing before auth.
  useEffect(() => {
    if (!isAuthenticated) return;

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationData | undefined;
      if (!data?.type) return;
      navigateFromNotification(router, data);
    });

    return () => subscription.remove();
  }, [router, isAuthenticated]);

  // PN-12: Handle the initial notification when the app was opened from a killed state.
  // Track the last processed identifier to avoid duplicate navigation.
  useEffect(() => {
    if (!isAuthenticated) return;

    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;
      const identifier = response.notification.request.identifier;
      if (lastProcessedNotificationRef.current === identifier) return;
      lastProcessedNotificationRef.current = identifier;
      const data = response.notification.request.content.data as NotificationData | undefined;
      if (!data?.type) return;
      navigateFromNotification(router, data);
    });
  }, [router, isAuthenticated]);
}
