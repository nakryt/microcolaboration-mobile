import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useSSE } from '@/shared/hooks/useSSE';
import { queryKeys } from '@/shared/api/queryKeys';
import type { SSEChatEvent, ChatMessage, MessagesPage } from '@/shared/types/chat';
import type { InfiniteData } from '@tanstack/react-query';

// SEC-CH02: strict roomId validation to prevent path traversal
const ROOM_ID_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;

// SEC-CH03: full Zod schema for SSE chat message validation
const chatMessageSchema = z.object({
  id: z.string(),
  chatRoomId: z.string(),
  senderBusinessId: z.string(),
  content: z.string(),
  messageType: z.enum(['text', 'template_proposal', 'image', 'collab_card']),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  isRead: z.boolean(),
  createdAt: z.string(),
});

function parseChatMessage(event: SSEChatEvent): ChatMessage | null {
  const result = chatMessageSchema.safeParse(event);
  if (!result.success) return null;
  return result.data as ChatMessage;
}

export function useRealtimeChat(roomId: string) {
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(true);
  // CR-CH09: track reconnect timer so it can be cleared on unmount
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // CR-CH09: clean up any pending reconnect timer on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimerRef.current !== null) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, []);

  // SEC-CH02: only connect SSE when roomId passes validation
  const isValidRoomId = ROOM_ID_REGEX.test(roomId);

  const handleMessage = useCallback(
    (event: SSEChatEvent) => {
      // SEC-CH03: validate full message structure via Zod
      const message = parseChatMessage(event);
      if (!message) return;

      // SEC-CH03: room isolation — discard messages intended for other rooms
      if (message.chatRoomId !== roomId) return;

      // CR-CH02: deduplicate against existing messages and optimistic entries
      queryClient.setQueryData<InfiniteData<MessagesPage>>(
        queryKeys.chat.messages(roomId),
        (old) => {
          if (!old) return old;
          const firstPage = old.pages[0];
          if (!firstPage) return old;

          const allMessages = old.pages.flatMap((page) => page.messages);

          // If a message with the same id already exists, skip insertion entirely
          if (allMessages.some((m) => m.id === message.id)) {
            return old;
          }

          // Check for an optimistic placeholder with matching content + sender;
          // replace it instead of prepending a duplicate
          const optimisticIndex = firstPage.messages.findIndex(
            (m) =>
              m.id.startsWith('optimistic-') &&
              m.content === message.content &&
              m.senderBusinessId === message.senderBusinessId,
          );

          if (optimisticIndex !== -1) {
            // Replace the optimistic message with the confirmed server message
            const updatedMessages = [...firstPage.messages];
            updatedMessages[optimisticIndex] = message;
            return {
              ...old,
              pages: [
                { ...firstPage, messages: updatedMessages },
                ...old.pages.slice(1),
              ],
            };
          }

          // No duplicate found — prepend the new message to the first page
          return {
            ...old,
            pages: [
              { ...firstPage, messages: [message, ...firstPage.messages] },
              ...old.pages.slice(1),
            ],
          };
        },
      );

      // Invalidate rooms list to update preview + unread count
      void queryClient.invalidateQueries({ queryKey: queryKeys.chat.rooms() });
    },
    [queryClient, roomId],
  );

  const { isConnected, disconnect } = useSSE<SSEChatEvent>(
    `/chat/rooms/${roomId}/events`,
    handleMessage,
    // SEC-CH02: only enable SSE when roomId is valid
    { enabled: enabled && isValidRoomId, maxRetries: 10, initialRetryDelay: 1_000 },
  );

  const reconnect = useCallback(() => {
    disconnect();
    // CR-CH09: store timer ref so it can be cleared on unmount
    setEnabled(false);
    reconnectTimerRef.current = setTimeout(() => {
      reconnectTimerRef.current = null;
      setEnabled(true);
    }, 100);
  }, [disconnect]);

  return { isConnected, reconnect };
}
