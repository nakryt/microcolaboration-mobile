import { useEffect, useRef, useCallback, useState } from 'react';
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
 * Core SSE connection manager — extracted so it can be unit-tested independently
 * of the React hook in a node environment.
 *
 * Returns a cleanup function.
 */
export function createSSEConnection<T = unknown>(params: {
  url: string;
  token: string | null;
  onMessage: (data: T) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  maxRetries: number;
  initialRetryDelay: number;
  /** Injected for testing — defaults to global fetch */
  fetchImpl?: typeof fetch;
  /**
   * Called when the server responds with 401. Should attempt a token refresh and
   * return the new access token, or null if refresh is not possible (causing the
   * connection manager to stop retrying immediately).
   */
  onUnauthorized?: () => Promise<string | null>;
}): { abort: () => void } {
  // SEC-CH02: path sanity check — reject obviously malicious URLs early
  if (!params.url || params.url.includes('..') || params.url.includes('\0')) {
    params.onDisconnect?.();
    return { abort: () => {} };
  }

  const {
    url,
    token: initialToken,
    onMessage,
    onConnect,
    onDisconnect,
    maxRetries,
    initialRetryDelay,
    fetchImpl = fetch,
    onUnauthorized,
  } = params;

  let aborted = false;
  let retryCount = 0;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let controller = new AbortController();
  // Tracks the current token so it can be updated after a successful refresh
  let currentToken = initialToken;
  // Tracks the last event id for Last-Event-ID reconnect header (SSE spec §9.2)
  let lastEventId: string | null = null;

  const abort = () => {
    aborted = true;
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    controller.abort();
  };

  const connect = async () => {
    if (aborted) return;

    controller = new AbortController();

    let response: Response;
    try {
      response = await fetchImpl(url, {
        headers: {
          ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}),
          ...(lastEventId !== null ? { 'Last-Event-ID': lastEventId } : {}),
          Accept: 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
        signal: controller.signal,
      });
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      onDisconnect?.();
      scheduleRetry();
      return;
    }

    // On 401, attempt a token refresh before the next retry.
    // If refresh fails or no handler is provided, stop retrying immediately.
    if (response.status === 401) {
      onDisconnect?.();
      if (!onUnauthorized) return; // No way to refresh — give up

      const freshToken = await onUnauthorized();
      if (!freshToken) return; // Refresh failed — give up

      // Update the token used by future connect() calls
      currentToken = freshToken;
      scheduleRetry();
      return;
    }

    if (!response.ok) {
      onDisconnect?.();
      scheduleRetry();
      return;
    }

    if (!response.body) {
      onDisconnect?.();
      scheduleRetry();
      return;
    }

    onConnect?.();
    retryCount = 0;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const processBuffer = () => {
      const events = buffer.split(/\n\n/);
      buffer = events.pop() ?? '';

      for (const event of events) {
        let eventId: string | null = null;
        let dataLine: string | null = null;

        for (const line of event.split('\n')) {
          const trimmed = line.trim();
          if (trimmed.startsWith('id:')) {
            eventId = trimmed.slice('id:'.length).trim();
          } else if (trimmed.startsWith('data:')) {
            dataLine = trimmed.slice('data:'.length).trim();
          }
          // retry: fields are intentionally ignored — we use our own backoff logic
        }

        if (eventId !== null) {
          lastEventId = eventId;
        }

        if (dataLine) {
          try {
            const parsed = JSON.parse(dataLine) as T;
            onMessage(parsed);
          } catch {
            // Malformed JSON — skip
          }
        }
      }
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        processBuffer();
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    } finally {
      try { reader.releaseLock(); } catch { /* ignore */ }
    }

    if (!aborted) {
      onDisconnect?.();
      scheduleRetry();
    }
  };

  const scheduleRetry = () => {
    if (aborted || retryCount >= maxRetries) return;
    const delay = Math.min(
      initialRetryDelay * Math.pow(2, retryCount),
      MAX_RETRY_DELAY_MS,
    );
    retryCount += 1;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      void connect();
    }, delay);
  };

  void connect();

  return { abort };
}

/**
 * SSE hook using fetch + ReadableStream (EventSource is not available in React Native).
 * Automatically injects Bearer token, reconnects with exponential backoff, and
 * refreshes the access token when the server responds with 401 before retrying.
 *
 * Auth: sends Bearer token in the Authorization header on every connection attempt.
 * If the server returns 401, the token is refreshed once before retrying.
 * Do NOT pass tokens as query parameters — this hook handles auth via headers.
 */
export function useSSE<T = unknown>(
  path: string,
  onMessage: (data: T) => void,
  options: UseSSEOptions = {},
): { isConnected: boolean; disconnect: () => void } {
  const { enabled = true, maxRetries = 5, initialRetryDelay = 1_000 } = options;

  const [isConnected, setIsConnected] = useState(false);

  // Stable ref so the connection closure always calls the latest onMessage
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const connectionRef = useRef<{ abort: () => void } | null>(null);

  const disconnect = useCallback(() => {
    connectionRef.current?.abort();
    connectionRef.current = null;
    setIsConnected(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const start = async () => {
      let token: string | null = null;
      try {
        token = await getToken();
      } catch {
        // Token read failed — nothing to connect with
        return;
      }

      if (cancelled) return;

      const conn = createSSEConnection<T>({
        url: `${ENV.API_URL}${path}`,
        token,
        onMessage: (data) => onMessageRef.current(data),
        onConnect: () => setIsConnected(true),
        onDisconnect: () => setIsConnected(false),
        maxRetries,
        initialRetryDelay,
        onUnauthorized: refreshSSEToken,
      });

      connectionRef.current = conn;
    };

    void start();

    return () => {
      cancelled = true;
      connectionRef.current?.abort();
      connectionRef.current = null;
      setIsConnected(false);
    };
  // path, maxRetries, initialRetryDelay are all primitives — safe deps
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, path, maxRetries, initialRetryDelay]);

  return { isConnected, disconnect };
}
