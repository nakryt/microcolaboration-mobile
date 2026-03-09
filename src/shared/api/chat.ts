import { z } from 'zod';
import { apiCallUnwrap, type QueryParams } from './client';
import type { ChatRoom, ChatMessage } from '@/shared/types/chat';

export interface SendMessagePayload {
  content: string;
  messageType?: 'text' | 'image';
}

const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(4000, 'Message too long').trim(),
  messageType: z.enum(['text', 'image']).optional().default('text'),
});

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
      // GetMessagesParams values (number | string | undefined) are all assignable to
      // QueryParams at runtime; `as` widens the typed interface to the index-signature
      // type that buildUrl requires — this cast is intentional and safe.
      { query: params as QueryParams },
    ),

  sendMessage: (roomId: string, payload: SendMessagePayload): Promise<ChatMessage> => {
    const validated = sendMessageSchema.parse(payload);
    return apiCallUnwrap<ChatMessage>(`/chat/rooms/${roomId}/messages`, {
      method: 'POST',
      body: validated,
    });
  },

  markRead: (roomId: string): Promise<void> =>
    apiCallUnwrap<void>(`/chat/rooms/${roomId}/read`, { method: 'POST' }),
};
