import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { notificationsApi } from '@/shared/api/notifications';

// Configure notification behavior for foreground display.
// shouldShowAlert is false because SSE handles foreground in-app display.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: true,
    shouldSetBadge: true,
    priority: Notifications.AndroidNotificationPriority.HIGH,
  }),
});

/**
 * Requests push notification permissions and returns the Expo push token,
 * or null if the device is a simulator, permissions are denied, or the
 * EAS project ID is missing.
 */
export async function registerForPushNotifications(): Promise<string | null> {
  // Push notifications do not work on simulators / emulators.
  if (!Device.isDevice) return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  // Android requires a notification channel before tokens can be obtained.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563EB',
    });
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) return null;

  const pushToken = await Notifications.getExpoPushTokenAsync({ projectId });
  return pushToken.data;
}

/**
 * Returns a stable device identifier composed of platform, model name and
 * installation ID. Used to associate / remove push tokens server-side.
 */
export function getDeviceId(): string {
  const model = Device.modelName ?? 'unknown';
  const installId = Constants.installationId ?? String(Date.now());
  return `${Platform.OS}-${model}-${installId}`;
}

// Re-export notificationsApi so callers that only import from this module
// don't need a second import. Not strictly necessary but keeps the service
// self-contained.
export { notificationsApi };
