import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { notificationsApi } from '@/shared/api/notifications';

// Configure notification behavior for foreground display.
// shouldShowAlert is false because SSE handles foreground in-app display.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    priority: Notifications.AndroidNotificationPriority.HIGH,
  }),
});

/**
 * Creates Android notification channels for matches, messages, and default
 * notifications. Safe to call on iOS — it is a no-op on non-Android platforms.
 */
export async function setupNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Promise.all([
    Notifications.setNotificationChannelAsync('matches', {
      name: 'Matches',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563EB',
    }),
    Notifications.setNotificationChannelAsync('messages', {
      name: 'Messages',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563EB',
    }),
    Notifications.setNotificationChannelAsync('default', {
      name: 'Other',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#2563EB',
    }),
  ]);
}

/**
 * Registers for push notifications and returns the Expo push token,
 * assuming permissions have already been granted. Does NOT request
 * permissions — call requestPermissionsAsync() before this.
 * Returns null if the device is a simulator or the EAS project ID is missing.
 */
export async function registerPushToken(): Promise<string | null> {
  if (!Device.isDevice) {
    if (__DEV__) console.log('[Push] Not a physical device, skipping');
    return null;
  }

  await setupNotificationChannels();

  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (__DEV__) console.log('[Push] EAS projectId:', projectId ?? 'MISSING');
  if (!projectId) return null;

  const pushToken = await Notifications.getExpoPushTokenAsync({ projectId });
  if (__DEV__) console.log('[Push] Token obtained:', pushToken.data?.substring(0, 30));
  return pushToken.data;
}

/**
 * Returns a stable device identifier. Uses Application.androidId on Android
 * and Application.getIosIdForVendorAsync on iOS (cached after first call).
 * SA-P1-1: Falls back to a cryptographic UUID persisted in SecureStore
 * instead of a predictable "unknown" string that would cause collisions.
 */
const DEVICE_ID_KEY = 'device_id_fallback';
let cachedDeviceId: string | null = null;

export async function getDeviceId(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;

  let installId: string | null = null;
  if (Platform.OS === 'android') {
    installId = Application.androidId;
  } else {
    installId = await Application.getIosIdForVendorAsync();
  }

  if (!installId) {
    // Generate and persist a random UUID so each device has a unique, stable ID.
    installId = await SecureStore.getItemAsync(DEVICE_ID_KEY);
    if (!installId) {
      installId = Crypto.randomUUID();
      await SecureStore.setItemAsync(DEVICE_ID_KEY, installId);
    }
  }

  cachedDeviceId = `${Platform.OS}-${installId}`;
  return cachedDeviceId;
}

// Re-export notificationsApi so callers that only import from this module
// don't need a second import. Not strictly necessary but keeps the service
// self-contained.
export { notificationsApi };
