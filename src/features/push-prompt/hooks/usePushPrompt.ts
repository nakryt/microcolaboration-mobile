import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { usePushPromptStore } from '../stores/usePushPromptStore';
import { PushPromptModal } from '../components/PushPromptModal';
import { MiuiInstructionModal } from '../components/MiuiInstructionModal';
import {
  getDeviceId,
  registerPushToken,
} from '@/shared/services/pushNotifications';
import { notificationsApi } from '@/shared/api/notifications';

interface UsePushPromptResult {
  promptModal: React.ReactElement | null;
  miuiModal: React.ReactElement | null;
}

/**
 * Orchestrates the Tinder-style push notification soft prompt.
 * Shows PushPromptModal when shouldShowPrompt() returns true.
 * After user accepts, requests system permissions and registers the push token.
 * On Android permission denial, falls back to MiuiInstructionModal.
 *
 * Mount this hook once in app/(tabs)/_layout.tsx (authenticated area).
 */
export function usePushPrompt(): UsePushPromptResult {
  const status = usePushPromptStore((s) => s.status);
  const declinedAt = usePushPromptStore((s) => s.declinedAt);
  const accept = usePushPromptStore((s) => s.accept);
  const decline = usePushPromptStore((s) => s.decline);

  const [showPrompt, setShowPrompt] = useState(false);
  const [showMiui, setShowMiui] = useState(false);
  const registeringRef = useRef(false);
  const acceptingRef = useRef(false);

  const registerTokenAndDevice = useCallback(async () => {
    if (registeringRef.current) return;
    registeringRef.current = true;
    try {
      const token = await registerPushToken();
      if (!token) return;

      const deviceId = await getDeviceId();
      await notificationsApi.registerDevice({
        token,
        deviceId,
        platform: Platform.OS,
      });
    } catch (err) {
      if (__DEV__) console.error('[PushPrompt] Token registration failed:', err);
    } finally {
      registeringRef.current = false;
    }
  }, []);

  // Decide whether to show the prompt or silently register the token.
  useEffect(() => {
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    let shouldShow = false;

    if (status === 'not_asked') {
      shouldShow = true;
    } else if (status === 'declined' && declinedAt !== null) {
      shouldShow = Date.now() - new Date(declinedAt).getTime() >= SEVEN_DAYS_MS;
    }

    if (shouldShow) {
      setShowPrompt(true);
      return;
    }

    // Already accepted — silently register/refresh the token on every app launch.
    if (status === 'accepted') {
      void registerTokenAndDevice();
    }
  }, [status, declinedAt, registerTokenAndDevice]);

  // CR-PP08: After MIUI modal is shown, re-check permissions when user returns from Settings.
  // If they enabled notifications manually, auto-accept and register the token.
  useEffect(() => {
    if (!showMiui) return;

    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (nextState !== 'active') return;

      const { status: permStatus } = await Notifications.getPermissionsAsync();
      if (permStatus === 'granted') {
        setShowMiui(false);
        accept();
        void registerTokenAndDevice();
      }
    });

    return () => subscription.remove();
  }, [showMiui, accept, registerTokenAndDevice]);

  const onAccept = useCallback(async () => {
    if (acceptingRef.current) return;
    acceptingRef.current = true;

    setShowPrompt(false);

    try {
      const { status: permStatus } = await Notifications.requestPermissionsAsync();

      if (permStatus === 'granted') {
        accept();
        void registerTokenAndDevice();
      } else {
        // Permission was denied by the OS.
        if (Platform.OS === 'android') {
          // On Android (MIUI / Xiaomi devices), guide the user to Settings manually.
          setShowMiui(true);
        } else {
          // On iOS the system won't ask again — record the decline.
          decline();
        }
      }
    } finally {
      acceptingRef.current = false;
    }
  }, [accept, decline, registerTokenAndDevice]);

  const onDecline = useCallback(() => {
    setShowPrompt(false);
    decline();
  }, [decline]);

  const onOpenSettings = useCallback(() => {
    void Linking.openSettings();
  }, []);

  const onDismissMiui = useCallback(() => {
    setShowMiui(false);
    decline();
  }, [decline]);

  const promptModal = React.createElement(PushPromptModal, {
    visible: showPrompt,
    onAccept,
    onDecline,
  });

  const miuiModal = React.createElement(MiuiInstructionModal, {
    visible: showMiui,
    onOpenSettings,
    onDismiss: onDismissMiui,
  });

  return { promptModal, miuiModal };
}
