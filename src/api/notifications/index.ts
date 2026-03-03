import { apiCall, buildStreamUrl, type ApiResult } from '../_core';

export interface NotificationItem {
  id: string;
  [key: string]: unknown;
}

export interface NotificationParams {
  page?: string;
  limit?: string;
  unreadOnly?: string;
  cursor?: string;
}

export async function getNotifications(
  params: NotificationParams,
  token: string,
): Promise<ApiResult<unknown>> {
  return apiCall<unknown>('/notifications', {
    token,
    query: params as Record<string, string>,
  });
}

export async function markNotificationsRead(
  data: { ids: string[] },
  token: string,
  requestId?: string,
): Promise<ApiResult<void>> {
  return apiCall<void>('/notifications/read', {
    method: 'POST',
    token,
    body: data,
    headers: requestId ? { 'X-Request-ID': requestId } : undefined,
  });
}

/** Returns the full SSE stream URL for notifications. */
export function getNotificationStreamUrl(): string {
  return buildStreamUrl('/notifications/stream');
}
