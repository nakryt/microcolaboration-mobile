import { apiCall, type ApiResult } from '../_core';

export interface Suggestion {
  id: string;
  [key: string]: unknown;
}

export async function getSuggestions(
  params: { limit?: number },
  token: string,
): Promise<ApiResult<Suggestion[]>> {
  return apiCall<Suggestion[]>('/suggestions', {
    token,
    query: params as Record<string, number>,
  });
}
