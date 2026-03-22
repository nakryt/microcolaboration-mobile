import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { ChatRoomItem } from '../components/ChatRoomItem';
import type { ChatRoom } from '@/shared/types/chat';

// expo-image mock
jest.mock('expo-image', () => ({
  Image: 'Image',
}));

const baseRoom: ChatRoom = {
  id: 'room-1',
  matchId: 'match-1',
  businessAId: 'biz-a',
  businessBId: 'biz-b',
  lastMessageAt: new Date(Date.now() - 5 * 60_000).toISOString(), // 5 min ago
  lastMessagePreview: 'Hello there',
  unreadCount: 0,
  isActive: true,
  createdAt: new Date().toISOString(),
  partner: { id: 'biz-b', name: 'Partner Corp', logoUrl: null },
};

describe('ChatRoomItem', () => {
  it('renders partner name and last message', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    expect(screen.getByTestId('text-room-name')).toBeTruthy();
    expect(screen.getByTestId('text-last-message')).toBeTruthy();
  });

  it('shows unread badge when unreadCount > 0', () => {
    const room = { ...baseRoom, unreadCount: 3 };
    render(<ChatRoomItem room={room} onPress={jest.fn()} />);
    expect(screen.getByTestId('badge-unread')).toBeTruthy();
    const button = screen.getByTestId('item-chat-room');
    expect(button.props.accessibilityLabel).toContain('3 непрочитаних');
  });

  it('does not show unread badge when unreadCount is 0', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    expect(screen.queryByTestId('badge-unread')).toBeNull();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<ChatRoomItem room={baseRoom} onPress={onPress} />);
    fireEvent.press(screen.getByTestId('item-chat-room'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('has correct accessibilityRole', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    const item = screen.getByTestId('item-chat-room');
    expect(item.props.accessibilityRole).toBe('button');
  });

  it('has accessibilityLabel with partner name', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    const item = screen.getByTestId('item-chat-room');
    expect(item.props.accessibilityLabel).toContain('Partner Corp');
  });

  it('includes unread info in accessibilityLabel when unread > 0', () => {
    const room = { ...baseRoom, unreadCount: 5 };
    render(<ChatRoomItem room={room} onPress={jest.fn()} />);
    const item = screen.getByTestId('item-chat-room');
    expect(item.props.accessibilityLabel).toContain('5 непрочитаних');
  });
});
