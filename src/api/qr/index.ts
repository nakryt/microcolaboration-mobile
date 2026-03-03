import { apiCall, type ApiResult } from '../_core';

export interface QrScanResult {
  landingUrl?: string;
  [key: string]: unknown;
}

export interface QrLandingData {
  [key: string]: unknown;
}

export async function getQrLanding(code: string): Promise<ApiResult<QrLandingData>> {
  return apiCall<QrLandingData>(`/qr/${encodeURIComponent(code)}/landing`);
}

export async function scanQrCode(
  code: string,
  params: { fp?: string },
): Promise<ApiResult<QrScanResult>> {
  return apiCall<QrScanResult>(`/qr/${encodeURIComponent(code)}/scan`, {
    method: 'POST',
    query: params.fp ? { fp: params.fp } : undefined,
  });
}

export async function recordQrConversion(
  visitId: string,
  data: unknown,
  token?: string,
): Promise<ApiResult<unknown>> {
  return apiCall<unknown>(`/qr/${encodeURIComponent(visitId)}/conversion`, {
    method: 'POST',
    token,
    body: data,
  });
}

export async function getActiveQrCodes(apiKey: string): Promise<ApiResult<string[]>> {
  return apiCall<string[]>('/qr/active-codes', {
    headers: { Authorization: apiKey ? `Bearer ${apiKey}` : '' },
  });
}
