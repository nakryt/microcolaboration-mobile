import React, { useCallback } from 'react';
import { RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { SkeletonList } from '@/components/ui/Skeleton';
import { ChatRoomItem } from '@/features/chat/components/ChatRoomItem';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useChatRooms } from '@/features/chat/hooks/useChatRooms';
import type { ChatRoom } from '@/shared/types/chat';

export default function ChatScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: rooms, isLoading, isError, refetch, isRefetching } = useChatRooms();

  // CR-CH16: stable callback passed directly to ChatRoomItem — no inline closure in renderItem
  const handlePress = useCallback(
    (roomId: string) => {
      router.push(`/chat/${roomId}`);
    },
    [router],
  );

  // CR-CH16: renderItem no longer wraps onPress in an inline function
  const renderItem = useCallback(
    ({ item }: { item: ChatRoom }) => (
      <ChatRoomItem room={item} onPress={handlePress} />
    ),
    [handlePress],
  );

  const keyExtractor = useCallback((item: ChatRoom) => item.id, []);

  // Provide an estimated item height so FlashList can pre-size scroll metrics
  // before measuring cells (room item height ~76px).
  // FlashList v2's overrideItemLayout type only declares { span? } but the
  // underlying RecyclerView also reads `size` at runtime for height estimation.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const overrideItemLayout = useCallback((layout: any) => {
    layout.size = 76;
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between border-b border-gray-100 px-4 py-4 dark:border-gray-800">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">
          {t('chat.title')}
        </Text>
        <NotificationBell />
      </View>

      {/* Loading skeleton */}
      {isLoading && (
        <View className="px-4 pt-4">
          <SkeletonList count={3} />
        </View>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <ErrorState onRetry={() => void refetch()} />
      )}

      {/* List */}
      {!isLoading && !isError && (
        <FlashList
          data={rooms ?? []}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          overrideItemLayout={overrideItemLayout}
          ListEmptyComponent={
            <EmptyState
              icon="💬"
              title={t('chat.noRooms')}
              subtitle={t('chat.noRoomsDescription')}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
            />
          }
          contentContainerStyle={{ paddingBottom: 16 }}
        />
      )}
    </SafeAreaView>
  );
}
