import { useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { chatApi } from '@/shared/api/chat';

const MESSAGES_LIMIT = 20;

export function useChatMessages(roomId: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.chat.messages(roomId),
    // pageParam is the `before` ISO timestamp cursor (undefined = first page)
    queryFn: ({ pageParam }) =>
      chatApi.getMessages(roomId, {
        limit: MESSAGES_LIMIT,
        before: pageParam as string | undefined,
      }),
    initialPageParam: undefined as string | undefined,
    // Next page cursor = createdAt of the oldest message in the current batch
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasMore || lastPage.messages.length === 0) return undefined;
      return lastPage.messages[lastPage.messages.length - 1]?.createdAt;
    },
    staleTime: 0,
  });
}
