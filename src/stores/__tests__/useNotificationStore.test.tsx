import { act, renderHook } from '@testing-library/react-native';
import { useNotificationStore } from '../useNotificationStore';
import type { AppNotification } from '../useNotificationStore';

function makeNotification(id: string, isRead = false): AppNotification {
  return { id, type: 'test', title: 'Test', body: null, metadata: {}, isRead, createdAt: new Date().toISOString() };
}

describe('useNotificationStore', () => {
  beforeEach(() => {
    act(() => {
      useNotificationStore.getState().setNotifications([]);
    });
  });

  it('prependNotification increments unreadCount for unread notification', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => { result.current.prependNotification(makeNotification('1', false)); });
    expect(result.current.unreadCount).toBe(1);
  });

  it('prependNotification does not increment unreadCount for read notification', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => { result.current.prependNotification(makeNotification('1', true)); });
    expect(result.current.unreadCount).toBe(0);
  });

  it('prependNotification ignores duplicate ids', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => { result.current.prependNotification(makeNotification('1', false)); });
    act(() => { result.current.prependNotification(makeNotification('1', false)); });
    expect(result.current.unreadCount).toBe(1);
    expect(result.current.notifications).toHaveLength(1);
  });

  it('markAsRead decrements unreadCount correctly', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => {
      result.current.setNotifications([makeNotification('1', false), makeNotification('2', false)]);
    });
    expect(result.current.unreadCount).toBe(2);
    act(() => { result.current.markAsRead(['1']); });
    expect(result.current.unreadCount).toBe(1);
  });

  it('markAsRead does not go below 0 for already-read notifications', () => {
    const { result } = renderHook(() => useNotificationStore());
    act(() => { result.current.setNotifications([makeNotification('1', true)]); });
    act(() => { result.current.markAsRead(['1']); });
    expect(result.current.unreadCount).toBe(0);
  });
});
