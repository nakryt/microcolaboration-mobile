import { apiCall, ApiCallError } from '@/shared/api/client';
import type { DiscoverCandidate, SwipePayload, SwipeResult } from '../types/discover.types';

export const discoverService = {
  async getCandidates(
    page: number = 1,
  ): Promise<{ candidates: DiscoverCandidate[]; hasMore: boolean }> {
    const result = await apiCall<{ candidates: DiscoverCandidate[]; hasMore: boolean }>(
      '/discover',
      { query: { page, limit: 20 } },
    );
    if (!result.ok) throw new Error(result.error);
    return result.data;
  },

  async swipe(payload: SwipePayload): Promise<SwipeResult> {
    const result = await apiCall<SwipeResult>('/matches/swipe', {
      method: 'POST',
      body: payload,
    });
    if (!result.ok) {
      // Surface 429 status so the screen can show a rate-limit message
      throw new ApiCallError(result.error, result.status);
    }
    return result.data;
  },
};
