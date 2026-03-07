import { useInfiniteQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { chatApi } from '@/shared/api/chat';

export function useChatMessages(roomId: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.chat.messages(roomId),
    queryFn: ({ pageParam }) =>
      chatApi.getMessages(roomId, { page: pageParam as number, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      lastPage.hasMore ? (lastPageParam as number) + 1 : undefined,
    staleTime: 0,
  });
}
