import { useQueryClient, useMutation } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { chatApi, type SendMessagePayload } from '@/shared/api/chat';
import type { ChatMessage } from '@/shared/types/chat';
import type { InfiniteData } from '@tanstack/react-query';

interface MessagesPage {
  messages: ChatMessage[];
  hasMore: boolean;
}

export function useSendMessage(roomId: string, senderBusinessId: string) {
  const queryClient = useQueryClient();
  const messagesKey = queryKeys.chat.messages(roomId);

  return useMutation({
    mutationFn: (payload: SendMessagePayload) => chatApi.sendMessage(roomId, payload),

    onMutate: async (payload) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: messagesKey });

      // Snapshot the previous value for rollback
      const previousData = queryClient.getQueryData<InfiniteData<MessagesPage>>(messagesKey);

      // Build optimistic message
      const optimisticMessage: ChatMessage = {
        id: `optimistic-${Date.now()}`,
        chatRoomId: roomId,
        senderBusinessId,
        content: payload.content,
        messageType: payload.messageType ?? 'text',
        metadata: null,
        isRead: false,
        createdAt: new Date().toISOString(),
      };

      // Prepend optimistic message to cache
      queryClient.setQueryData<InfiniteData<MessagesPage>>(messagesKey, (old) => {
        if (!old) return old;
        const firstPage = old.pages[0];
        if (!firstPage) return old;
        return {
          ...old,
          pages: [
            { ...firstPage, messages: [optimisticMessage, ...firstPage.messages] },
            ...old.pages.slice(1),
          ],
        };
      });

      return { previousData, optimisticId: optimisticMessage.id };
    },

    onError: (_error, _payload, context) => {
      // Roll back to the snapshot
      if (context?.previousData !== undefined) {
        queryClient.setQueryData<InfiniteData<MessagesPage>>(messagesKey, context.previousData);
      }
    },

    onSuccess: (realMessage, _payload, context) => {
      if (!context) return;
      // Replace the optimistic message with the real one
      queryClient.setQueryData<InfiniteData<MessagesPage>>(messagesKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            messages: page.messages.map((msg) =>
              msg.id === context.optimisticId ? realMessage : msg,
            ),
          })),
        };
      });
    },

    onSettled: () => {
      // Always refresh the rooms list to update last message preview
      void queryClient.invalidateQueries({ queryKey: queryKeys.chat.rooms() });
    },
  });
}
