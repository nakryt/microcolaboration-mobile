import { apiCall, buildStreamUrl, type ApiResult } from '../_core';

export interface ChatRoom {
  id: string;
  [key: string]: unknown;
}

export interface ChatMessage {
  id: string;
  [key: string]: unknown;
}

export async function getChatRooms(token: string): Promise<ApiResult<ChatRoom[]>> {
  return apiCall<ChatRoom[]>('/chat/rooms', { token });
}

export async function createChatRoom(data: unknown, token: string): Promise<ApiResult<ChatRoom>> {
  return apiCall<ChatRoom>('/chat/rooms', { method: 'POST', token, body: data });
}

export async function getChatMessages(
  roomId: string,
  params: { limit?: number | string; before?: string },
  token: string,
): Promise<ApiResult<ChatMessage[]>> {
  return apiCall<ChatMessage[]>(`/chat/rooms/${encodeURIComponent(roomId)}/messages`, {
    token,
    query: params as Record<string, string | number>,
  });
}

export async function sendChatMessage(
  roomId: string,
  data: unknown,
  token: string,
): Promise<ApiResult<ChatMessage>> {
  return apiCall<ChatMessage>(`/chat/rooms/${encodeURIComponent(roomId)}/messages`, {
    method: 'POST',
    token,
    body: data,
  });
}

export async function markChatRoomRead(
  roomId: string,
  token: string,
): Promise<ApiResult<void>> {
  return apiCall<void>(`/chat/rooms/${encodeURIComponent(roomId)}/read`, {
    method: 'POST',
    token,
  });
}

/** Returns the full SSE stream URL for a chat room. */
export function getChatStreamUrl(roomId: string): string {
  return buildStreamUrl(`/chat/rooms/${encodeURIComponent(roomId)}/stream`);
}
