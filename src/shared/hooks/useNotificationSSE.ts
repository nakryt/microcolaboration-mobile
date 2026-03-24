import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useSSE } from './useSSE';
import { useAuthStore } from '@/stores/useAuthStore';
import { useNotificationStore } from '@/stores/useNotificationStore';
import type { AppNotification } from '@/stores/useNotificationStore';

export function useNotificationSSE(): void {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const prependNotification = useNotificationStore((s) => s.prependNotification);
  const setConnected = useNotificationStore((s) => s.setConnected);

  const { isConnected } = useSSE<AppNotification>(
    '/notifications/stream',
    (data) => {
      // Filter out SSE handshake message — it's not a real notification
      if ((data as { type?: string }).type === 'connected') return;
      prependNotification(data);
    },
    {
      enabled: isAuthenticated && Platform.OS !== 'web',
    },
  );

  useEffect(() => {
    setConnected(isConnected);
  }, [isConnected, setConnected]);
}
