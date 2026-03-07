import { createMMKV } from 'react-native-mmkv';
import type { MMKV } from 'react-native-mmkv';
import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

const ENCRYPTION_KEY_STORAGE = 'mc_mmkv_enc_key';

// Module-level singleton — null until initializeStorage() resolves.
let _mmkv: MMKV | null = null;

/**
 * Generate a cryptographically secure hex-encoded random key.
 * Requires crypto.getRandomValues (available in Hermes since RN 0.71).
 * Throws if the API is unavailable rather than falling back to Math.random.
 */
function generateRandomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  if (typeof crypto === 'undefined' || !crypto.getRandomValues) {
    throw new Error(
      '[storage] crypto.getRandomValues is unavailable. ' +
        'Cannot generate a secure encryption key.',
    );
  }
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Initialize MMKV with a randomly-generated encryption key that is persisted
 * in SecureStore (Keychain / Keystore). Must be awaited before any store
 * access. Called once from AuthProvider on app startup.
 */
export async function initializeStorage(): Promise<void> {
  let encryptionKey = await SecureStore.getItemAsync(ENCRYPTION_KEY_STORAGE);

  if (!encryptionKey) {
    encryptionKey = generateRandomHex(32);
    await SecureStore.setItemAsync(ENCRYPTION_KEY_STORAGE, encryptionKey, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  _mmkv = createMMKV({ id: 'microcollab-storage', encryptionKey });
}

/**
 * Returns the initialized MMKV instance.
 * Throws if called before initializeStorage() has resolved — callers must
 * ensure AuthProvider awaits initializeStorage() before rendering children.
 */
export function getMMKV(): MMKV {
  if (!_mmkv) {
    throw new Error(
      '[storage] getMMKV() called before initializeStorage() resolved. ' +
        'Ensure AuthProvider awaits initializeStorage() before rendering children.',
    );
  }
  return _mmkv;
}

/**
 * A Proxy that forwards all MMKV method calls to the lazy singleton.
 * Zustand stores reference this object at module evaluation time (before
 * initializeStorage resolves), so we need a stable reference.
 */
export const mmkv = new Proxy({} as MMKV, {
  get(_target, prop: string) {
    const instance = getMMKV();
    const value = (instance as unknown as Record<string, unknown>)[prop];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});

/**
 * Zustand StateStorage adapter backed by the encrypted MMKV proxy.
 * react-native-mmkv v4 uses remove() instead of delete().
 */
export const mmkvStorage: StateStorage = {
  getItem: (key) => mmkv.getString(key) ?? null,
  setItem: (key, value) => mmkv.set(key, value),
  removeItem: (key) => {
    mmkv.remove(key);
  },
};
