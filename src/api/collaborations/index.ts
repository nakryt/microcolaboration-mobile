import { apiCall, type ApiResult } from '../_core';

export interface Collaboration {
  id: string;
  [key: string]: unknown;
}

export async function getCollaborations(token: string): Promise<ApiResult<Collaboration[]>> {
  return apiCall<Collaboration[]>('/collaborations', { token });
}

export async function createCollaboration(
  data: unknown,
  token: string,
): Promise<ApiResult<Collaboration>> {
  return apiCall<Collaboration>('/collaborations', { method: 'POST', token, body: data });
}

export async function getCollaborationById(
  id: string,
  token: string,
): Promise<ApiResult<Collaboration>> {
  return apiCall<Collaboration>(`/collaborations/${encodeURIComponent(id)}`, { token });
}

export async function updateCollaborationById(
  id: string,
  data: unknown,
  token: string,
): Promise<ApiResult<Collaboration>> {
  return apiCall<Collaboration>(`/collaborations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: data,
  });
}

export async function getCollaborationQrSvg(
  id: string,
  businessId: string,
  token: string,
): Promise<ApiResult<string>> {
  return apiCall<string>(
    `/collaborations/${encodeURIComponent(id)}/qr-svg`,
    { token, query: { businessId } },
  );
}
