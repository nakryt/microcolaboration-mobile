import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import type { FlashListRef } from '@shopify/flash-list';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { chatApi } from '@/shared/api/chat';
import { queryKeys } from '@/shared/api/queryKeys';
import { useChatMessages } from '@/features/chat/hooks/useChatMessages';
import { useChatRooms } from '@/features/chat/hooks/useChatRooms';
import { useRealtimeChat } from '@/features/chat/hooks/useRealtimeChat';
import { useSendMessage } from '@/features/chat/hooks/useSendMessage';
import { ChatHeader } from '@/features/chat/components/ChatHeader';
import { ChatInput } from '@/features/chat/components/ChatInput';
import { MessageBubble } from '@/features/chat/components/MessageBubble';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAuthStore } from '@/stores/useAuthStore';
import type { ChatMessage, ChatRoom } from '@/shared/types/chat';

const ROOM_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export default function ChatRoomScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { roomId } = useLocalSearchParams<{ roomId: string }>();

  if (!roomId || !ROOM_ID_REGEX.test(roomId)) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
        <ErrorState message={t('matches.detail.invalidId')} onRetry={() => router.back()} />
      </SafeAreaView>
    );
  }

  return <ChatRoomContent roomId={roomId} />;
}

interface ChatRoomContentProps {
  roomId: string;
}

function ChatRoomContent({ roomId }: ChatRoomContentProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const user = useAuthStore((s) => s.user);
  const businessId = user?.businessId ?? '';

  // CR-CH12: call useChatRooms so partner data is available even on cold-cache deep-links
  const { data: rooms } = useChatRooms();
  const cachedRooms = rooms ?? queryClient.getQueryData<ChatRoom[]>(queryKeys.chat.rooms());
  const room = cachedRooms?.find((r) => r.id === roomId);
  const partner = room?.partner ?? { name: '', logoUrl: null };

  const {
    data,
    isError,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
  } = useChatMessages(roomId);

  const { isConnected, reconnect } = useRealtimeChat(roomId);

  const { mutate: sendMessage, isPending: isSending } = useSendMessage(roomId, businessId);

  // CR-CH05: memoize the reversed messages array to avoid re-creating it every render
  const messages = useMemo<ChatMessage[]>(
    () => (data ? [...data.pages.flatMap((page) => page.messages)].reverse() : []),
    [data],
  );

  // CR-CH11: only call markRead when there are unread messages to avoid unnecessary API calls
  useFocusEffect(
    useCallback(() => {
      if ((room?.unreadCount ?? 0) > 0) {
        void chatApi.markRead(roomId);
      }
    }, [roomId, room?.unreadCount]),
  );

  // Ref to scroll to the bottom when a new SSE message arrives
  const listRef = useRef<FlashListRef<ChatMessage>>(null);
  const prevMessageCount = useRef(messages.length);
  useEffect(() => {
    if (messages.length > prevMessageCount.current && messages.length > 0) {
      listRef.current?.scrollToEnd({ animated: true });
    }
    prevMessageCount.current = messages.length;
  }, [messages.length]);

  function handleSend(text: string) {
    sendMessage({ content: text, messageType: 'text' });
  }

  // For oldest-at-top layout: scrolling to the top (start of the list) loads older messages
  function handleStartReached() {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }

  const renderItem = useCallback(
    ({ item }: { item: ChatMessage }) => (
      <MessageBubble
        message={item}
        isOwn={item.senderBusinessId === businessId}
      />
    ),
    [businessId],
  );

  const keyExtractor = useCallback((item: ChatMessage) => item.id, []);

  // Provide an estimated item height so FlashList can pre-size scroll metrics
  // before measuring cells (message bubble ~60px average).
  // FlashList v2's overrideItemLayout type only declares { span? } but the
  // underlying RecyclerView also reads `size` at runtime for height estimation.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const overrideItemLayout = useCallback((layout: any) => {
    layout.size = 60;
  }, []);

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
        <ChatHeader partner={partner} isConnected={isConnected} onBack={() => router.back()} />
        <ErrorState onRetry={() => void refetch()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950" edges={['top']}>
      <ChatHeader partner={partner} isConnected={isConnected} onBack={() => router.back()} />

      {/* SSE reconnect banner — shown when connection is lost */}
      {!isConnected && (
        <View className="items-center bg-yellow-50 py-2 dark:bg-yellow-900/20">
          <Pressable
            onPress={reconnect}
            accessibilityRole="button"
            accessibilityLabel={t('chat.reconnect')}
            className="px-4 py-1"
          >
            <Text className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
              {t('chat.reconnect')}
            </Text>
          </Pressable>
        </View>
      )}

      {/* CR-CH08: 'height' on Android causes content clipping; use 'padding' on iOS, undefined on Android */}
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlashList
          ref={listRef}
          data={messages}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          overrideItemLayout={overrideItemLayout}
          // Scrolling to the start (top) of the oldest-at-top list loads older messages
          onStartReached={handleStartReached}
          onStartReachedThreshold={0.1}
          ListHeaderComponent={
            isFetchingNextPage ? (
              <Text className="py-2 text-center text-xs text-gray-400 dark:text-gray-500">
                {t('chat.loadingMore')}
              </Text>
            ) : null
          }
          contentContainerStyle={{ padding: 12 }}
        />

        <View style={{ paddingBottom: insets.bottom }}>
          <ChatInput onSend={handleSend} disabled={isSending} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
