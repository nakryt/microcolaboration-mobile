import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { MessageBubble } from '../components/MessageBubble';
import type { ChatMessage } from '@/shared/types/chat';

const baseMessage: ChatMessage = {
  id: 'msg-1',
  chatRoomId: 'room-1',
  senderBusinessId: 'biz-a',
  content: 'Hello world',
  messageType: 'text',
  metadata: null,
  isRead: false,
  createdAt: new Date('2025-01-15T14:30:00Z').toISOString(),
};

describe('MessageBubble', () => {
  it('renders the message content', () => {
    render(<MessageBubble message={baseMessage} isOwn={true} />);
    expect(screen.getByTestId('text-message')).toBeTruthy();
  });

  it('own message container has items-end class', () => {
    render(<MessageBubble message={baseMessage} isOwn={true} />);
    const container = screen.getByTestId('bubble-message');
    expect(container.props.className).toContain('items-end');
  });

  it('partner message container has items-start class', () => {
    render(<MessageBubble message={baseMessage} isOwn={false} />);
    const container = screen.getByTestId('bubble-message');
    expect(container.props.className).toContain('items-start');
  });

  it('shows timestamp when showTimestamp is true', () => {
    render(<MessageBubble message={baseMessage} isOwn={true} showTimestamp />);
    expect(screen.getByTestId('text-timestamp')).toBeTruthy();
  });

  it('does not show timestamp when showTimestamp is false', () => {
    render(<MessageBubble message={baseMessage} isOwn={true} showTimestamp={false} />);
    expect(screen.queryByTestId('text-timestamp')).toBeNull();
  });

  it('shows single checkmark (✓) for own unread messages', () => {
    render(<MessageBubble message={{ ...baseMessage, isRead: false }} isOwn={true} />);
    expect(screen.getByText('✓')).toBeTruthy();
  });

  it('shows double checkmark (✓✓) for own read messages', () => {
    render(<MessageBubble message={{ ...baseMessage, isRead: true }} isOwn={true} />);
    expect(screen.getByText('✓✓')).toBeTruthy();
  });

  it('does not show read indicator for partner messages', () => {
    render(<MessageBubble message={{ ...baseMessage, isRead: true }} isOwn={false} />);
    expect(screen.queryByText('✓✓')).toBeNull();
    expect(screen.queryByText('✓')).toBeNull();
  });

  it('accessibilityLabel contains sender and content', () => {
    render(<MessageBubble message={baseMessage} isOwn={true} />);
    const container = screen.getByTestId('bubble-message');
    expect(container.props.accessibilityLabel).toContain('Hello world');
    expect(container.props.accessibilityLabel).toContain('Ви');
  });
});
