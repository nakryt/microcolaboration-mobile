import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/shared/api/queryKeys';
import { chatApi } from '@/shared/api/chat';

export function useChatRooms() {
  return useQuery({
    queryKey: queryKeys.chat.rooms(),
    queryFn: chatApi.getRooms,
    staleTime: 30_000,
  });
}
