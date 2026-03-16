import type { MMKV } from 'react-native-mmkv';
import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

const ENCRYPTION_KEY_STORAGE = 'mc_mmkv_enc_key';

// Module-level singleton — null until initializeStorage() resolves.
let _mmkv: MMKV | null = null;

// Lazy-load react-native-mmkv so that a missing NitroModules binding
// (Expo Go, pre-rebuild dev client) does NOT crash at module evaluation.
// If the require fails, _createMMKV stays null and initializeStorage()
// will throw, which AuthProvider catches and handles gracefully.
// eslint-disable-next-line @typescript-eslint/no-require-imports
let _createMMKV: ((opts: { id: string; encryptionKey?: string }) => MMKV) | null = null;
try {
  _createMMKV = (
    require('react-native-mmkv') as {
      createMMKV: (opts: { id: string; encryptionKey?: string }) => MMKV;
    }
  ).createMMKV;
} catch {
  // NitroModules unavailable — MMKV persistence disabled for this session.
}

/**
 * Generate a cryptographically secure hex-encoded random key.
 * Requires crypto.getRandomValues (available in Hermes since RN 0.71).
 */
function generateRandomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto === 'undefined' || !crypto.getRandomValues) {
    throw new Error('[storage] crypto.getRandomValues is unavailable.');
  }
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Initialize MMKV with a randomly-generated encryption key persisted in
 * SecureStore. Called once from AuthProvider on app startup. Throws if
 * react-native-mmkv or SecureStore are unavailable — AuthProvider catches
 * this and calls clearUser() so the splash screen is always dismissed.
 */
export async function initializeStorage(): Promise<void> {
  if (!_createMMKV) {
    throw new Error(
      '[storage] react-native-mmkv is not available. ' +
        'Use a development build (not Expo Go) to enable MMKV storage.',
    );
  }

  let encryptionKey = await SecureStore.getItemAsync(ENCRYPTION_KEY_STORAGE);

  if (!encryptionKey) {
    encryptionKey = generateRandomHex(32);
    await SecureStore.setItemAsync(ENCRYPTION_KEY_STORAGE, encryptionKey, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  _mmkv = _createMMKV({ id: 'microcollab-storage', encryptionKey });
}

/**
 * Returns the initialized MMKV instance, or null if not yet ready.
 */
export function getMMKV(): MMKV | null {
  return _mmkv;
}

/**
 * A Proxy that forwards MMKV method calls to the lazy singleton.
 * Returns undefined for any property access before initializeStorage()
 * resolves — callers must guard against undefined return values.
 */
export const mmkv = new Proxy({} as MMKV, {
  get(_target, prop: string) {
    if (!_mmkv) return undefined;
    const value = (_mmkv as unknown as Record<string, unknown>)[prop];
    return typeof value === 'function' ? value.bind(_mmkv) : value;
  },
});

/**
 * Zustand StateStorage adapter backed by the encrypted MMKV singleton.
 * All operations are silent no-ops before initializeStorage() resolves
 * or when MMKV is unavailable — Zustand treats null getItem as "no value".
 */
export const mmkvStorage: StateStorage = {
  getItem: (key) => _mmkv?.getString(key) ?? null,
  setItem: (key, value) => _mmkv?.set(key, value),
  removeItem: (key) => _mmkv?.remove(key),
};
