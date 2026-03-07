import { apiCallUnwrap } from './client';
import type { ChatRoom, ChatMessage } from '@/shared/types/chat';

export interface SendMessagePayload {
  content: string;
  messageType?: 'text' | 'image';
}

export interface GetMessagesParams {
  page?: number;
  limit?: number;
  before?: string;
}

export const chatApi = {
  getRooms: (): Promise<ChatRoom[]> =>
    apiCallUnwrap<ChatRoom[]>('/chat/rooms'),

  getMessages: (
    roomId: string,
    params?: GetMessagesParams,
  ): Promise<{ messages: ChatMessage[]; hasMore: boolean }> =>
    apiCallUnwrap<{ messages: ChatMessage[]; hasMore: boolean }>(
      `/chat/rooms/${roomId}/messages`,
      { query: params as Record<string, string | number | boolean | null | undefined> },
    ),

  sendMessage: (roomId: string, payload: SendMessagePayload): Promise<ChatMessage> =>
    apiCallUnwrap<ChatMessage>(`/chat/rooms/${roomId}/messages`, {
      method: 'POST',
      body: payload,
    }),

  markRead: (roomId: string): Promise<void> =>
    apiCallUnwrap<void>(`/chat/rooms/${roomId}/read`, { method: 'POST' }),
};
