import { apiCallUnwrap } from './client';

export type CollaborationStatus = 'pending' | 'active' | 'completed' | 'cancelled';

export interface Collaboration {
  id: string;
  title: string;
  templateId: string | null;
  partnerBusinessId: string;
  partnerName: string;
  partnerLogo: string | null;
  status: CollaborationStatus;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CollaborationDetail extends Collaboration {
  description: string | null;
  metrics: Record<string, unknown> | null;
}

export interface CreateCollaborationPayload {
  partnerId: string;
  templateId?: string;
  title: string;
  startDate: string;
  endDate?: string;
}

export interface UpdateCollaborationStatusPayload {
  status: CollaborationStatus;
}

export const collaborationsApi = {
  list: (params?: {
    status?: CollaborationStatus;
    page?: number;
  }): Promise<{ collaborations: Collaboration[]; total: number }> =>
    apiCallUnwrap<{ collaborations: Collaboration[]; total: number }>('/collaborations', {
      query: params as Record<string, string | number | boolean | null | undefined>,
    }),

  getById: (id: string): Promise<CollaborationDetail> =>
    apiCallUnwrap<CollaborationDetail>(`/collaborations/${id}`),

  create: (payload: CreateCollaborationPayload): Promise<{ id: string }> =>
    apiCallUnwrap<{ id: string }>('/collaborations', { method: 'POST', body: payload }),

  updateStatus: (
    id: string,
    payload: UpdateCollaborationStatusPayload,
  ): Promise<CollaborationDetail> =>
    apiCallUnwrap<CollaborationDetail>(`/collaborations/${id}/status`, {
      method: 'PATCH',
      body: payload,
    }),
};
