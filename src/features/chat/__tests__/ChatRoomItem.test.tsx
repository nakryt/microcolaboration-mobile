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
    expect(screen.getByText('Partner Corp')).toBeTruthy();
    expect(screen.getByText('Hello there')).toBeTruthy();
  });

  it('shows unread badge when unreadCount > 0', () => {
    const room = { ...baseRoom, unreadCount: 3 };
    render(<ChatRoomItem room={room} onPress={jest.fn()} />);
    // The unread count is reflected in the accessibilityLabel of the button
    const button = screen.getByRole('button');
    expect(button.props.accessibilityLabel).toContain('3 непрочитаних');
  });

  it('does not show unread badge when unreadCount is 0', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    expect(screen.queryByText('0')).toBeNull();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<ChatRoomItem room={baseRoom} onPress={onPress} />);
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('has correct accessibilityRole', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    expect(screen.getByRole('button')).toBeTruthy();
  });

  it('has accessibilityLabel with partner name', () => {
    render(<ChatRoomItem room={baseRoom} onPress={jest.fn()} />);
    const button = screen.getByRole('button');
    expect(button.props.accessibilityLabel).toContain('Partner Corp');
  });

  it('includes unread info in accessibilityLabel when unread > 0', () => {
    const room = { ...baseRoom, unreadCount: 5 };
    render(<ChatRoomItem room={room} onPress={jest.fn()} />);
    const button = screen.getByRole('button');
    expect(button.props.accessibilityLabel).toContain('5 непрочитаних');
  });
});
