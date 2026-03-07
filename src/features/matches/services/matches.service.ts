import { apiCall } from '@/shared/api/client';
import type {
  Match,
  MatchDetail,
  CollabTemplate,
  CreateCollaborationPayload,
} from '../types/match.types';

export const matchesService = {
  async getMatches(): Promise<Match[]> {
    const result = await apiCall<Match[]>('/matches');
    if (!result.ok) throw new Error(result.error);
    return result.data;
  },

  async getMatchDetail(businessId: string): Promise<MatchDetail> {
    const result = await apiCall<MatchDetail>(`/matches/partner/${businessId}/detail`);
    if (!result.ok) throw new Error(result.error);
    return result.data;
  },

  async getCollabTemplates(): Promise<CollabTemplate[]> {
    const result = await apiCall<CollabTemplate[]>('/collab-templates');
    if (!result.ok) throw new Error(result.error);
    return result.data;
  },

  async createCollaboration(payload: CreateCollaborationPayload): Promise<{ id: string }> {
    const result = await apiCall<{ id: string }>('/collaborations', {
      method: 'POST',
      body: payload,
    });
    if (!result.ok) throw new Error(result.error);
    return result.data;
  },
};
