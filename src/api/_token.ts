/**
 * In-memory token store for the mobile app.
 *
 * For production, replace the storage with expo-secure-store:
 *   import * as SecureStore from 'expo-secure-store';
 *   await SecureStore.setItemAsync('access_token', token);
 *   const token = await SecureStore.getItemAsync('access_token');
 */

let _accessToken: string | null = null;
let _refreshToken: string | null = null;

export function getToken(): string | null {
  return _accessToken;
}

export function setToken(accessToken: string, refreshToken?: string): void {
  _accessToken = accessToken;
  if (refreshToken !== undefined) {
    _refreshToken = refreshToken;
  }
}

export function getRefreshToken(): string | null {
  return _refreshToken;
}

export function clearTokens(): void {
  _accessToken = null;
  _refreshToken = null;
}
