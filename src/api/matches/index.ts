import { apiCall, type ApiResult } from '../_core';

export interface Match {
  id: string;
  [key: string]: unknown;
}

export interface SwipeResult {
  isMatch?: boolean;
  matched?: boolean;
  matchId?: string;
  chatRoomId?: string;
  [key: string]: unknown;
}

export async function getMatches(token: string): Promise<ApiResult<Match[]>> {
  return apiCall<Match[]>('/matches', { token });
}

export async function swipeMatch(
  data: { targetBusinessId: string; interested: boolean },
  token: string,
): Promise<ApiResult<SwipeResult>> {
  return apiCall<SwipeResult>('/matches/swipe', { method: 'POST', token, body: data });
}

export async function getDiscoveryCandidates(
  params: { limit?: number },
  token: string,
): Promise<ApiResult<unknown>> {
  return apiCall<unknown>('/businesses/discover', {
    token,
    query: params as Record<string, number>,
  });
}
