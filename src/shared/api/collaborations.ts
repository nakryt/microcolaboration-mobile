import { apiCallUnwrap, type QueryParams } from './client';

export type CollaborationStatus =
  | 'proposed'
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'paused'
  | 'rejected';

export interface CollaborationPartner {
  id: string;
  name: string;
  logoUrl: string | null;
}

export interface CollaborationTemplate {
  id: string;
  name: string;
}

export interface Collaboration {
  id: string;
  businessAId: string;
  businessBId: string;
  templateId: string | null;
  type: string | null;
  title: string | null;
  terms: Record<string, unknown> | null;
  status: CollaborationStatus;
  startDate: string | null;
  endDate: string | null;
  totalScansA: number;
  totalScansB: number;
  createdAt: string;
  updatedAt: string;
  partner: CollaborationPartner | null;
  template: CollaborationTemplate | null;
}

export interface QrCode {
  id: string;
  businessId: string;
  partnerBusinessId: string;
  code: string;
  qrDataUrl: string | null;
  landingUrl: string | null;
  discountPercent: number | null;
  totalScans: number;
  uniqueScans: number;
  isActive: boolean;
  expiresAt: string | null;
}

export interface CollaborationDetail extends Collaboration {
  qrCodes: QrCode[];
}

export interface CreateCollaborationPayload {
  partnerBusinessId: string;
  templateId?: string;
  title: string;
  startDate: string;
  endDate?: string;
}

export interface CollaborationTerms {
  discountPercent?: number;
  validDays?: number;
  maxCoupons?: number | null;
  customTerms?: string;
}

export interface UpdateCollaborationPayload {
  status?: CollaborationStatus;
  title?: string;
  terms?: CollaborationTerms;
}

export interface QrSvgResponse {
  svg: string;
  code: string;
  landingUrl: string;
}

export const collaborationsApi = {
  list: (params?: {
    status?: CollaborationStatus;
    page?: number;
  }): Promise<Collaboration[]> =>
    apiCallUnwrap<Collaboration[]>('/collaborations', {
      // params values (string | number | undefined) are all assignable to QueryParams
      // at runtime; `as` widens the typed interface to the index-signature type that
      // buildUrl requires — this cast is intentional and safe.
      query: params as QueryParams,
    }),

  getById: (id: string): Promise<CollaborationDetail> =>
    apiCallUnwrap<CollaborationDetail>(`/collaborations/${encodeURIComponent(id)}`),

  create: (payload: CreateCollaborationPayload): Promise<{ id: string }> =>
    apiCallUnwrap<{ id: string }>('/collaborations', { method: 'POST', body: payload }),

  update: (id: string, payload: UpdateCollaborationPayload): Promise<CollaborationDetail> =>
    apiCallUnwrap<CollaborationDetail>(`/collaborations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    }),

  getQrSvg: (id: string, businessId: string): Promise<QrSvgResponse> =>
    apiCallUnwrap<QrSvgResponse>(`/collaborations/${encodeURIComponent(id)}/qr-svg`, {
      query: { businessId },
    }),
};
