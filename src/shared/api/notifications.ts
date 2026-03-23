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
  // Backend returns a plain array; wrap it to match NotificationsResponse.
  list: async (params?: { limit?: number; unreadOnly?: boolean }): Promise<NotificationsResponse> => {
    const raw = await apiCallUnwrap<AppNotification[]>('/notifications', {
      query: params as QueryParams,
    });
    return {
      notifications: raw,
      unreadCount: raw.filter((n) => !n.isRead).length,
      hasMore: false,
    };
  },

  // Backend: POST /notifications/read  { ids: string[] }
  markRead: (id: string): Promise<void> =>
    apiCallUnwrap<void>('/notifications/read', { method: 'POST', body: { ids: [id] } }),

  markAllRead: (ids: string[]): Promise<void> =>
    apiCallUnwrap<void>('/notifications/read', { method: 'POST', body: { ids } }),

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
