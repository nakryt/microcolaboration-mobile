import { useEffect, useRef, useCallback, useState } from 'react';
import EventSource from 'react-native-sse';
import { getToken, getRefreshToken, setToken, clearTokens } from '@/shared/api/token';
import { ENV } from '@/shared/config/env';

export interface UseSSEOptions {
  enabled?: boolean;
  maxRetries?: number;
  initialRetryDelay?: number;
}

const MAX_RETRY_DELAY_MS = 30_000;

export interface SSEConnection {
  isConnected: boolean;
  disconnect: () => void;
}

/**
 * Attempts to refresh the SSE bearer token by calling the refresh endpoint directly.
 * Returns the new access token on success, or null if refresh fails (in which case
 * tokens are cleared so the user is treated as logged out).
 */
async function refreshSSEToken(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${ENV.API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      await clearTokens();
      return null;
    }
    const data = (await res.json()) as { accessToken: string; refreshToken?: string };
    await setToken(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch {
    await clearTokens();
    return null;
  }
}

/**
 * SSE hook using react-native-sse (XHR-based EventSource that supports streaming
 * in React Native — the native `fetch` does not expose `response.body` as a
 * ReadableStream, so the previous fetch-based implementation silently failed).
 *
 * Auth: sends Bearer token in the Authorization header on every connection attempt.
 * If the server returns 401, the token is refreshed once before retrying.
 */
export function useSSE<T = unknown>(
  path: string,
  onMessage: (data: T) => void,
  options: UseSSEOptions = {},
): { isConnected: boolean; disconnect: () => void } {
  const { enabled = true, maxRetries = 10, initialRetryDelay = 1_000 } = options;

  const [isConnected, setIsConnected] = useState(false);

  // Stable ref so the connection closure always calls the latest onMessage
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const esRef = useRef<EventSource | null>(null);
  const retryCountRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const disconnect = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    esRef.current?.close();
    esRef.current = null;
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const connect = async () => {
      if (cancelled) return;

      let token: string | null = null;
      try {
        token = await getToken();
      } catch {
        return;
      }
      if (cancelled) return;

      const fullUrl = `${ENV.API_URL}${path}`;
      console.log('[SSE] connecting to:', fullUrl, 'hasToken:', !!token);

      const es = new EventSource(fullUrl, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
      });

      esRef.current = es;

      es.addEventListener('open', () => {
        if (cancelled) return;
        console.log('[SSE] connected');
        retryCountRef.current = 0;
        setIsConnected(true);
      });

      es.addEventListener('message', (event) => {
        if (cancelled) return;
        const raw = event.data;
        if (!raw) return;

        try {
          const parsed = JSON.parse(raw) as T;
          console.log('[SSE] message:', JSON.stringify(parsed).substring(0, 100));
          onMessageRef.current(parsed);
        } catch {
          // Malformed JSON — skip
        }
      });

      es.addEventListener('error', async (event) => {
        if (cancelled) return;
        console.log('[SSE] error:', event.message, 'xhrStatus:', event.xhrStatus);
        setIsConnected(false);
        es.close();
        esRef.current = null;

        // On 401, attempt token refresh before retrying
        if (event.xhrStatus === 401) {
          const freshToken = await refreshSSEToken();
          if (!freshToken) {
            console.log('[SSE] token refresh failed, stopping');
            return;
          }
          // Retry immediately with fresh token
          if (!cancelled) void connect();
          return;
        }

        // Exponential backoff retry
        if (retryCountRef.current < maxRetries && !cancelled) {
          const delay = Math.min(
            initialRetryDelay * Math.pow(2, retryCountRef.current),
            MAX_RETRY_DELAY_MS,
          );
          retryCountRef.current += 1;
          console.log('[SSE] retrying in', delay, 'ms (attempt', retryCountRef.current, ')');
          retryTimerRef.current = setTimeout(() => {
            retryTimerRef.current = null;
            if (!cancelled) void connect();
          }, delay);
        }
      });

      es.addEventListener('close', () => {
        if (cancelled) return;
        console.log('[SSE] closed by server');
        setIsConnected(false);
      });
    };

    void connect();

    return () => {
      cancelled = true;
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      esRef.current?.close();
      esRef.current = null;
      setIsConnected(false);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, path, maxRetries, initialRetryDelay]);

  return { isConnected, disconnect };
}
