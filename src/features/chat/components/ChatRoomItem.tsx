import React, { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { isSafeImageUrl } from '@/shared/lib/images';
import { formatRelativeTime } from '../utils/formatRelativeTime';
import type { ChatRoom } from '@/shared/types/chat';

interface ChatRoomItemProps {
  room: ChatRoom;
  /** CR-CH16: stable callback; receives room id so renderItem doesn't create inline closures */
  onPress: (id: string) => void;
}

export const ChatRoomItem = memo(function ChatRoomItem({ room, onPress }: ChatRoomItemProps) {
  const { t } = useTranslation();
  const { partner, lastMessagePreview, lastMessageAt, unreadCount } = room;
  const avatarSrc = isSafeImageUrl(partner.logoUrl) ? partner.logoUrl : null;
  const relativeTime = lastMessageAt ? formatRelativeTime(lastMessageAt, t) : '';

  // CR-CH03: use i18n key for unread count label
  const unreadLabel =
    unreadCount > 0
      ? `, ${t('chat.unread', { count: unreadCount })}`
      : '';

  // CR-CH16: stable handler — avoids new closure per render in FlashList
  const handlePress = useCallback(() => {
    onPress(room.id);
  }, [onPress, room.id]);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${partner.name}${unreadLabel}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      className="min-h-[72px] flex-row items-center gap-3 bg-white px-4 py-3 dark:bg-gray-900"
      testID="item-chat-room"
    >
      {/* Avatar */}
      <View className="relative">
        <Image
          source={avatarSrc}
          placeholder={DEFAULT_BLURHASH}
          style={{ width: 52, height: 52, borderRadius: 26 }}
          contentFit="cover"
          transition={200}
          accessibilityElementsHidden
        />
        {unreadCount > 0 && (
          <View
            className="absolute -right-1 -top-1 min-w-[18px] items-center justify-center rounded-full bg-blue-500 px-1"
            accessibilityElementsHidden
            testID="badge-unread"
          >
            <Text className="text-[10px] font-bold leading-[18px] text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center justify-between gap-2">
          <Text
            className="flex-1 text-base font-semibold text-gray-900 dark:text-white"
            numberOfLines={1}
            testID="text-room-name"
          >
            {partner.name}
          </Text>
          {relativeTime !== '' && (
            <Text className="shrink-0 text-xs text-gray-400 dark:text-gray-500">
              {relativeTime}
            </Text>
          )}
        </View>
        {lastMessagePreview !== null && lastMessagePreview !== '' && (
          <Text
            className="mt-0.5 text-sm text-gray-500 dark:text-gray-400"
            numberOfLines={1}
            testID="text-last-message"
          >
            {lastMessagePreview}
          </Text>
        )}
      </View>
    </Pressable>
  );
});
