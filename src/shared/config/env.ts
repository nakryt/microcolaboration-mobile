import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra as
  | {
      apiUrl?: string;
    }
  | undefined;

const rawUrl = extra?.apiUrl ?? process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';

// Only enforce HTTPS in production
if (!__DEV__ && !rawUrl.startsWith('https://')) {
  throw new Error(`[ENV] API_URL must use HTTPS in production. Got: ${rawUrl}`);
}

export const ENV = {
  API_URL: rawUrl,
} as const;
