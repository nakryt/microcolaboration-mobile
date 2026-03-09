export interface ChatRoom {
  id: string;
  matchId: string | null;
  businessAId: string;
  businessBId: string;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  unreadCount: number;
  isActive: boolean;
  createdAt: string;
  partner: { id: string; name: string; logoUrl: string | null };
}

export interface ChatMessage {
  id: string;
  chatRoomId: string;
  senderBusinessId: string;
  content: string;
  messageType: 'text' | 'template_proposal' | 'image' | 'collab_card';
  metadata: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
}

/** Shared page shape used by useSendMessage and useRealtimeChat (CR-CH10) */
export interface MessagesPage {
  messages: ChatMessage[];
  hasMore: boolean;
}

export type SSEChatEvent =
  | ChatMessage
  | { type: 'connected'; roomId: string }
  | { type: 'reconnect'; reason?: string };

export type SSENotificationEvent =
  | {
      id: string;
      type: string;
      title: string;
      metadata: Record<string, unknown>;
      isRead: boolean;
      createdAt: string;
    }
  | { type: 'connected' }
  | { type: 'reconnect'; reason?: string };
