import { apiCallUnwrap, type QueryParams } from './client';

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  metadata: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  notifications: AppNotification[];
  unreadCount: number;
  hasMore: boolean;
}

export const notificationsApi = {
  list: (params?: { page?: number; unreadOnly?: boolean }): Promise<NotificationsResponse> =>
    apiCallUnwrap<NotificationsResponse>('/notifications', {
      // params values (number | boolean | undefined) are all assignable to QueryParams
      // at runtime; `as` widens the typed interface to the index-signature type that
      // buildUrl requires — this cast is intentional and safe.
      query: params as QueryParams,
    }),

  markRead: (id: string): Promise<void> =>
    apiCallUnwrap<void>(`/notifications/${id}/read`, { method: 'POST' }),

  markAllRead: (): Promise<void> =>
    apiCallUnwrap<void>('/notifications/read-all', { method: 'POST' }),

  registerDevice: (data: { token: string; deviceId: string; platform: string }): Promise<void> =>
    apiCallUnwrap<void>('/notifications/register-device', {
      method: 'POST',
      body: data,
    }),

  unregisterDevice: (deviceId: string): Promise<void> =>
    apiCallUnwrap<void>('/notifications/unregister-device', {
      method: 'POST',
      body: { deviceId },
    }),
};
