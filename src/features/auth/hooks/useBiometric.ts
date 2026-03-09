import { useState, useEffect } from 'react';
import { getMMKV } from '@/shared/lib/storage';

const BIOMETRIC_PREF_KEY = 'biometric_enabled';

export interface UseBiometricReturn {
  isAvailable: boolean;
  isEnabled: boolean;
  authenticate: () => Promise<boolean>;
  toggleBiometric: (enabled: boolean) => void;
}

// Minimal subset of expo-local-authentication types used here
interface AuthenticateResult {
  success: boolean;
}

interface LocalAuthModule {
  hasHardwareAsync: () => Promise<boolean>;
  isEnrolledAsync: () => Promise<boolean>;
  authenticateAsync: (options: {
    promptMessage: string;
    cancelLabel: string;
    fallbackLabel: string;
  }) => Promise<AuthenticateResult>;
}

let cachedLocalAuth: LocalAuthModule | null | undefined;

async function tryImportLocalAuth(): Promise<LocalAuthModule | null> {
  if (cachedLocalAuth !== undefined) return cachedLocalAuth;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-local-authentication') as LocalAuthModule;
    cachedLocalAuth = mod;
    return mod;
  } catch {
    cachedLocalAuth = null;
    return null;
  }
}

export function useBiometric(): UseBiometricReturn {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function check(): Promise<void> {
      const LocalAuthentication = await tryImportLocalAuth();
      if (!LocalAuthentication || cancelled) return;

      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (cancelled) return;

        const available = hasHardware && isEnrolled;
        setIsAvailable(available);

        if (available) {
          const mmkv = getMMKV();
          setIsEnabled(mmkv.getBoolean(BIOMETRIC_PREF_KEY) ?? false);
        }
      } catch {
        // Biometrics unavailable — leave defaults (false, false)
      }
    }

    void check();

    return () => {
      cancelled = true;
    };
  }, []);

  const authenticate = async (): Promise<boolean> => {
    const LocalAuthentication = await tryImportLocalAuth();
    if (!LocalAuthentication) return false;

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Увійдіть до MicroCollab',
        cancelLabel: 'Скасувати',
        fallbackLabel: 'Використати пароль',
      });
      return result.success;
    } catch {
      return false;
    }
  };

  const toggleBiometric = (enabled: boolean): void => {
    const mmkv = getMMKV();
    mmkv.set(BIOMETRIC_PREF_KEY, enabled);
    setIsEnabled(enabled);
  };

  return { isAvailable, isEnabled, authenticate, toggleBiometric };
}
