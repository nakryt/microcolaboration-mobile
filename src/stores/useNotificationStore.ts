import { create } from 'zustand';

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  metadata: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  isConnected: boolean;
  setNotifications: (notifications: AppNotification[]) => void;
  prependNotification: (notification: AppNotification) => void;
  markAsRead: (ids: string[]) => void;
  setConnected: (connected: boolean) => void;
}

export const useNotificationStore = create<NotificationState>()((set) => ({
  notifications: [],
  unreadCount: 0,
  isConnected: false,
  setNotifications: (notifications) =>
    set({ notifications, unreadCount: notifications.filter((n) => !n.isRead).length }),
  prependNotification: (notification) =>
    set((state) => {
      if (state.notifications.some((n) => n.id === notification.id)) return state;
      const notifications = [notification, ...state.notifications];
      return { notifications, unreadCount: notifications.filter((n) => !n.isRead).length };
    }),
  markAsRead: (ids) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        ids.includes(n.id) ? { ...n, isRead: true } : n,
      );
      return { notifications, unreadCount: notifications.filter((n) => !n.isRead).length };
    }),
  setConnected: (connected) => set({ isConnected: connected }),
}));
