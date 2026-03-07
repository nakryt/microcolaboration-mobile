import { ENV } from '@/shared/config/env';
import { clearTokens, getRefreshToken, getToken, setToken } from '@/shared/api/token';

export type ApiSuccess<T> = { ok: true; data: T; status: number };
export type ApiError = { ok: false; error: string; status: number; raw?: unknown };
export type ApiResult<T> = ApiSuccess<T> | ApiError;

export interface ApiCallOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** @deprecated Tokens are now managed automatically. Use skipAuth instead. */
  token?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  _isRetry?: boolean;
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
  } = options;

  const url = new URL(`${ENV.API_URL}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }

  const token = legacyToken ?? (skipAuth ? null : await getToken());

  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...extraHeaders,
  };

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error', status: 503 };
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
      newToken = await refreshAccessToken();
      isRefreshing = false;
      refreshQueue.forEach((cb) => cb(newToken));
      refreshQueue = [];
    }

    if (newToken) {
      return apiCall<T>(path, { ...options, _isRetry: true });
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
    const msg = Array.isArray(err?.message)
      ? err.message.join(', ')
      : (err?.message ?? 'Unknown error');
    return { ok: false, error: msg, status: res.status, raw: data };
  }

  return { ok: true, data: data as T, status: res.status };
}

export function buildStreamUrl(path: string, token?: string): string {
  const url = new URL(`${ENV.API_URL}${path}`);
  if (token) url.searchParams.set('token', token);
  return url.toString();
}
