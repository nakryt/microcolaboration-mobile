import { apiCall, type ApiResult } from '../_core';

export interface DashboardStats {
  [key: string]: unknown;
}

export interface DashboardSummary {
  [key: string]: unknown;
}

export async function getAnalytics(
  params: { days?: string | number },
  token: string,
): Promise<ApiResult<DashboardStats>> {
  return apiCall<DashboardStats>('/analytics', {
    token,
    query: params as Record<string, string | number>,
  });
}

export async function getDashboardSummary(token: string): Promise<ApiResult<DashboardSummary>> {
  return apiCall<DashboardSummary>('/analytics/dashboard-summary', { token });
}

export async function triggerAnalyticsAggregate(apiKey: string): Promise<ApiResult<unknown>> {
  return apiCall<unknown>('/analytics/aggregate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
  });
}
