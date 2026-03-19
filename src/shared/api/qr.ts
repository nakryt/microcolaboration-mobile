import { apiCallUnwrap } from './client';
import { ENV } from '@/shared/config/env';

export interface LandingPageData {
  business: {
    id: string;
    name: string;
    description: string | null;
    logo: string | null;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
    phone: string | null;
    instagramHandle: string | null;
    websiteUrl: string | null;
  };
  referrerBusiness: {
    id: string;
    name: string;
  };
  discountPercent: number | null;
  collaborationType: string | null;
}

export interface ScanResult {
  visitId: string;
  isUnique: boolean;
  discountPercent: number | null;
  landingUrl: string | null;
  partnerBusiness: {
    id: string;
    name: string;
    description: string | null;
  };
}

export interface RecordScanPayload {
  fp?: string;
}

export interface MarkConversionPayload {
  valueCents?: number;
}

/**
 * Public fetch — no Authorization header.
 * Used for /qr/:code/landing and /qr/:code/scan which are unauthenticated endpoints.
 */
async function apiCallPublic<T = unknown>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; query?: Record<string, string> } = {},
): Promise<T> {
  const { method = 'GET', body, query } = options;

  const url = new URL(`${ENV.API_URL}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      url.searchParams.set(k, v);
    }
  }

  const headers: Record<string, string> = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
  };

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : 'Network error');
  }

  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return null as T;
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new Error('Invalid JSON response');
  }

  if (res.status === 429) {
    throw new Error('Too many requests. Please try again later.');
  }

  if (!res.ok) {
    const err = data as { message?: string | string[] };
    const rawMsg = Array.isArray(err?.message)
      ? err.message.join(', ')
      : (err?.message ?? 'Unknown error');
    // Sanitize: cap length and strip potential stack traces
    const safeMsg = rawMsg.length > 200 ? rawMsg.slice(0, 200) : rawMsg;
    throw new Error(safeMsg);
  }

  return data as T;
}

export const qrApi = {
  /**
   * GET /qr/:code/landing — PUBLIC, no auth required.
   * Returns business info, referrer, discount, collaborationType.
   */
  getLanding: (code: string): Promise<LandingPageData> =>
    apiCallPublic<LandingPageData>(`/qr/${encodeURIComponent(code)}/landing`),

  /**
   * POST /qr/:code/scan — PUBLIC, no auth, rate-limited.
   * Records a QR scan visit. Optionally accepts a fingerprint query param.
   */
  recordScan: (code: string, fp?: string): Promise<ScanResult> =>
    apiCallPublic<ScanResult>(`/qr/${encodeURIComponent(code)}/scan`, {
      method: 'POST',
      ...(fp ? { query: { fp } } : {}),
    }),

  /**
   * POST /qr/:visitId/conversion — PROTECTED, JWT required.
   * Marks a visit as a conversion.
   */
  markConversion: (visitId: string, payload?: MarkConversionPayload): Promise<{ message: string }> =>
    apiCallUnwrap<{ message: string }>(`/qr/${encodeURIComponent(visitId)}/conversion`, {
      method: 'POST',
      body: payload ?? {},
    }),
};
