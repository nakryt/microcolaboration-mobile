import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra as
  | {
      apiUrl?: string;
    }
  | undefined;

export const ENV = {
  API_URL: extra?.apiUrl ?? process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001',
} as const;
