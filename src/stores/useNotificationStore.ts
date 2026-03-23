import { create } from 'zustand';

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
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
      // O(1): increment only when the new notification is unread
      const unreadCount = state.unreadCount + (notification.isRead ? 0 : 1);
      return { notifications, unreadCount };
    }),
  markAsRead: (ids) =>
    set((state) => {
      const idSet = new Set(ids);
      let readDelta = 0;
      const notifications = state.notifications.map((n) => {
        if (idSet.has(n.id) && !n.isRead) {
          readDelta++;
          return { ...n, isRead: true };
        }
        return n;
      });
      // O(1): subtract only the notifications that were actually unread
      return { notifications, unreadCount: state.unreadCount - readDelta };
    }),
  setConnected: (connected) => set({ isConnected: connected }),
}));
