import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ChevronLeft } from 'lucide-react-native';
import { useColorScheme } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { isSafeImageUrl } from '@/shared/lib/images';

interface ChatHeaderProps {
  partner: { name: string; logoUrl: string | null };
  isConnected: boolean;
  onBack: () => void;
}

export function ChatHeader({ partner, isConnected, onBack }: ChatHeaderProps) {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const avatarSrc = isSafeImageUrl(partner.logoUrl) ? partner.logoUrl : null;

  return (
    <View testID="header-chat" className="flex-row items-center gap-2 bg-white px-2 py-3 dark:bg-gray-900">
      {/* Back button */}
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        className="min-h-[48px] min-w-[48px] items-center justify-center rounded-full"
        testID="button-back"
      >
        <ChevronLeft size={24} color={isDark ? '#ffffff' : '#111827'} />
      </Pressable>

      {/* Avatar */}
      <Image
        source={avatarSrc}
        placeholder={DEFAULT_BLURHASH}
        style={{ width: 40, height: 40, borderRadius: 20 }}
        contentFit="cover"
        transition={200}
        accessibilityElementsHidden
      />

      {/* Name + SSE status */}
      <View className="flex-1">
        <Text
          className="text-base font-semibold text-gray-900 dark:text-white"
          numberOfLines={1}
          testID="text-partner-name"
        >
          {partner.name}
        </Text>
        <View className="flex-row items-center gap-1">
          <Text
            className={isConnected ? 'text-green-500' : 'text-gray-400'}
            accessibilityLabel={isConnected ? t('chat.connected') : t('chat.disconnected')}
          >
            ●
          </Text>
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            {isConnected ? t('chat.connected') : t('chat.disconnected')}
          </Text>
        </View>
      </View>
    </View>
  );
}
