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

  // Backend returns a plain ChatMessage[] ordered DESC (newest first).
  // We wrap it into { messages, hasMore } for the infinite-query layer.
  // Pagination uses a `before` cursor (ISO timestamp of the oldest fetched message),
  // not a page number — the `before` param is derived from the last item in the batch.
  getMessages: async (
    roomId: string,
    params?: GetMessagesParams,
  ): Promise<{ messages: ChatMessage[]; hasMore: boolean }> => {
    const limit = params?.limit ?? 20;
    const query: QueryParams = { limit };
    if (params?.before) query.before = params.before;
    const raw = await apiCallUnwrap<ChatMessage[]>(
      `/chat/rooms/${roomId}/messages`,
      { query },
    );
    return { messages: raw, hasMore: raw.length === limit };
  },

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
