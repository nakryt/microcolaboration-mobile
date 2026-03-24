import i18n from '@/shared/i18n';
import { ENV } from '@/shared/config/env';
import { clearTokens, getRefreshToken, getToken, setToken } from '@/shared/api/token';
import type { ApiResult } from '@/shared/types/api';

// Re-export for consumers that import from this module
export type { ApiSuccess, ApiError, ApiResult } from '@/shared/types/api';

/**
 * Error thrown by `apiCallUnwrap` on non-OK responses.
 * Carries the HTTP status code so consumers can match against it without
 * brittle string parsing.
 */
export class ApiCallError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiCallError';
  }
}

/** Allowed scalar types for query string parameters. */
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface ApiCallOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** @deprecated Tokens are now managed automatically. Use skipAuth instead. */
  token?: string;
  body?: unknown;
  query?: QueryParams;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  _isRetry?: boolean;
  /** @internal Used by the refresh-retry path to inject the fresh token directly,
   *  avoiding a stale SecureStore read. Not part of the public API. */
  _freshToken?: string;
}

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

async function refreshAccessToken(): Promise<string | null> {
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

function toSafeErrorMessage(status: number, rawMessage: string): string {
  const lower = rawMessage.toLowerCase();

  // Only forward specific known business error messages
  if (lower.includes('email already exists')) return 'This email is already in use';
  if (lower.includes('invalid credentials')) return 'Invalid email or password';
  if (lower.includes('email not verified')) return 'Email not verified';
  if (lower.includes('account not found')) return 'Account not found';

  // Generic safe messages by HTTP status code
  if (status === 401) return 'Invalid email or password';
  if (status === 403) return 'Access denied';
  if (status === 404) return 'Resource not found';
  if (status === 409) return 'Conflict: resource already exists';
  if (status === 422) return 'Please check the entered data';
  if (status >= 500) return 'Server error. Please try again later';
  return 'An error occurred. Please try again';
}

export async function apiCall<T = unknown>(
  path: string,
  options: ApiCallOptions = {},
): Promise<ApiResult<T>> {
  const {
    method = 'GET',
    body,
    query,
    headers: extraHeaders,
    skipAuth = false,
    _isRetry = false,
    token: legacyToken,
    _freshToken,
  } = options;

  const url = new URL(`${ENV.API_URL}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }

  // Preference order: injected fresh token (post-refresh) > legacy token > SecureStore
  const token = _freshToken ?? legacyToken ?? (skipAuth ? null : await getToken());

  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    'Accept-Language': i18n.language ?? 'en',
    ...extraHeaders,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, error: 'Request timed out. Check your connection.', status: 503 };
    }
    return { ok: false, error: err instanceof Error ? err.message : 'Network error', status: 503 };
  } finally {
    clearTimeout(timeoutId);
  }

  // Auto-refresh on 401
  if (res.status === 401 && !skipAuth && !_isRetry) {
    let newToken: string | null;

    if (isRefreshing) {
      newToken = await new Promise<string | null>((resolve) => {
        refreshQueue.push(resolve);
      });
    } else {
      isRefreshing = true;
      try {
        newToken = await refreshAccessToken();
      } finally {
        isRefreshing = false;
        refreshQueue.forEach((cb) => cb(newToken ?? null));
        refreshQueue = [];
      }
    }

    if (newToken) {
      // Pass the fresh token directly to avoid a potentially stale SecureStore read
      return apiCall<T>(path, { ...options, _isRetry: true, _freshToken: newToken });
    }
    return { ok: false, error: 'Session expired', status: 401 };
  }

  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return { ok: true, data: null as T, status: res.status };
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    return { ok: false, error: 'Invalid JSON response', status: res.status };
  }

  if (!res.ok) {
    const err = data as { message?: string | string[] };
    const rawMsg = Array.isArray(err?.message)
      ? err.message.join(', ')
      : (err?.message ?? 'Unknown error');
    return { ok: false, error: toSafeErrorMessage(res.status, rawMsg), status: res.status, raw: data };
  }

  return { ok: true, data: data as T, status: res.status };
}

/**
 * Like `apiCall`, but unwraps the `ApiResult<T>` envelope.
 * Returns `T` directly on success; throws an `Error` with the error message on failure.
 *
 * Use this in domain API modules so consumers (TanStack Query hooks, services) get
 * `Promise<T>` and can rely on the thrown-error contract instead of checking `.ok`.
 */
export async function apiCallUnwrap<T = unknown>(
  path: string,
  options: ApiCallOptions = {},
): Promise<T> {
  const result = await apiCall<T>(path, options);
  if (!result.ok) throw new ApiCallError(result.error, result.status);
  return result.data;
}

// Builds the full SSE endpoint URL. Authentication is handled via Bearer token
// in the Authorization header on every request — see createSSEConnection in useSSE.ts.
export function buildStreamUrl(path: string): string {
  return `${ENV.API_URL}${path}`;
}
