const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3002";
const appUrl = process.env.EXPO_PUBLIC_APP_URL ?? "https://app.microcollab.io";

if (__DEV__) console.log("[ENV] API_URL:", apiUrl);

// Only enforce HTTPS in production
if (!__DEV__ && !apiUrl.startsWith("https://")) {
  throw new Error(`[ENV] API_URL must use HTTPS in production. Got: ${apiUrl}`);
}

export const ENV = {
  API_URL: apiUrl,
  APP_URL: appUrl,
} as const;
