import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { formatMessageTime } from '../utils/formatRelativeTime';
import type { ChatMessage } from '@/shared/types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  showTimestamp?: boolean;
}

export const MessageBubble = memo(function MessageBubble({ message, isOwn, showTimestamp = true }: MessageBubbleProps) {
  const { t } = useTranslation();
  const time = formatMessageTime(message.createdAt);
  const senderLabel = isOwn ? t('chat.you') : t('chat.partner');
  const accessLabel = `${senderLabel}: ${message.content}, ${time}`;

  return (
    <View
      className={`mb-1 ${isOwn ? 'items-end' : 'items-start'}`}
      accessibilityRole="text"
      accessibilityLabel={accessLabel}
      testID="bubble-message"
    >
      <View
        className={`max-w-[80%] rounded-2xl px-4 py-2 ${
          isOwn
            ? 'rounded-br-sm bg-blue-500'
            : 'rounded-bl-sm bg-gray-100 dark:bg-gray-800'
        }`}
      >
        <Text
          className={`text-sm leading-5 ${
            isOwn ? 'text-white' : 'text-gray-900 dark:text-white'
          }`}
          testID="text-message"
        >
          {message.content}
        </Text>
      </View>

      {showTimestamp && (
        <View className="mt-1 flex-row items-center gap-1 px-1">
          <Text className="text-[10px] text-gray-400 dark:text-gray-500" testID="text-timestamp">{time}</Text>
          {isOwn && (
            <Text
              className="text-[10px] text-gray-400 dark:text-gray-500"
              accessibilityLabel={message.isRead ? t('chat.read') : t('chat.sent')}
            >
              {message.isRead ? '✓✓' : '✓'}
            </Text>
          )}
        </View>
      )}
    </View>
  );
});
