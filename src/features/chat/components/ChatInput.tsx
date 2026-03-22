import React, { useState, useRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { ArrowUp } from 'lucide-react-native';
import { useColorScheme } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const trimmed = text.trim();
  const canSend = trimmed.length > 0 && !disabled;

  function handleSend() {
    if (!canSend) return;
    onSend(trimmed);
    setText('');
    inputRef.current?.clear();
  }

  return (
    <View className="flex-row items-end gap-2 border-t border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
      <TextInput
        ref={inputRef}
        value={text}
        onChangeText={setText}
        placeholder={t('chat.typeMessage')}
        placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
        multiline
        maxLength={4000}
        scrollEnabled
        accessibilityLabel={t('chat.messageField')}
        className="max-h-24 min-h-[40px] flex-1 rounded-2xl bg-gray-100 px-4 py-2 text-sm text-gray-900 dark:bg-gray-800 dark:text-white"
        style={{ textAlignVertical: 'center' }}
        onSubmitEditing={handleSend}
        blurOnSubmit={false}
        testID="input-message"
      />
      <Pressable
        onPress={handleSend}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel={t('chat.sendMessage')}
        accessibilityState={{ disabled: !canSend }}
        className={`min-h-[48px] min-w-[48px] items-center justify-center rounded-full ${
          canSend ? 'bg-blue-500' : 'bg-gray-200 dark:bg-gray-700'
        }`}
        testID="button-send"
      >
        <ArrowUp
          size={20}
          color={canSend ? '#ffffff' : isDark ? '#6b7280' : '#9ca3af'}
        />
      </Pressable>
    </View>
  );
}
