import { apiCallUnwrap } from './client';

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
      query: params as Record<string, string | number | boolean | null | undefined>,
    }),

  markRead: (id: string): Promise<void> =>
    apiCallUnwrap<void>(`/notifications/${id}/read`, { method: 'POST' }),

  markAllRead: (): Promise<void> =>
    apiCallUnwrap<void>('/notifications/read-all', { method: 'POST' }),
};
