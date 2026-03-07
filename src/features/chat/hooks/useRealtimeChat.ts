import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSSE } from '@/shared/hooks/useSSE';
import { queryKeys } from '@/shared/api/queryKeys';
import type { SSEChatEvent, ChatMessage } from '@/shared/types/chat';
import type { InfiniteData } from '@tanstack/react-query';

interface MessagesPage {
  messages: ChatMessage[];
  hasMore: boolean;
}

function isChatMessage(event: SSEChatEvent): event is ChatMessage {
  return (
    typeof (event as ChatMessage).id === 'string' &&
    typeof (event as ChatMessage).content === 'string' &&
    typeof (event as ChatMessage).chatRoomId === 'string'
  );
}

export function useRealtimeChat(roomId: string) {
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(true);

  const handleMessage = useCallback(
    (event: SSEChatEvent) => {
      if (!isChatMessage(event)) return;

      // Prepend new message to the infinite query cache
      queryClient.setQueryData<InfiniteData<MessagesPage>>(
        queryKeys.chat.messages(roomId),
        (old) => {
          if (!old) return old;
          const firstPage = old.pages[0];
          if (!firstPage) return old;
          return {
            ...old,
            pages: [
              { ...firstPage, messages: [event, ...firstPage.messages] },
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
    { enabled, maxRetries: 10, initialRetryDelay: 1_000 },
  );

  const reconnect = useCallback(() => {
    disconnect();
    // Toggle enabled off then on via state to restart the SSE effect
    setEnabled(false);
    setTimeout(() => setEnabled(true), 100);
  }, [disconnect]);

  return { isConnected, reconnect };
}
