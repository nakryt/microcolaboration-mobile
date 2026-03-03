/**
 * Core HTTP client for NestJS backend communication (React Native / Expo).
 * All API calls must go through `apiCall`.
 */

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';

export type ApiSuccess<T> = { ok: true; data: T; status: number };
export type ApiError = { ok: false; error: string; status: number; raw?: unknown };
export type ApiResult<T> = ApiSuccess<T> | ApiError;

export interface ApiCallOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  token?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
}

export async function apiCall<T = unknown>(
  path: string,
  options: ApiCallOptions = {},
): Promise<ApiResult<T>> {
  const { method = 'GET', token, body, query, headers: extraHeaders } = options;

  const url = new URL(`${API_URL}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) {
        url.searchParams.set(k, String(v));
      }
    }
  }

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
    const msg = err instanceof Error ? err.message : 'Network error';
    return { ok: false, error: msg, status: 503 };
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

/** Build the full backend URL for SSE streams. */
export function buildStreamUrl(path: string): string {
  return `${API_URL}${path}`;
}
