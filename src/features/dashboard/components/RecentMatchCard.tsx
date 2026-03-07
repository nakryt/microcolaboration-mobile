import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { isSafeImageUrl } from '@/shared/lib/images';
import { shadowColor } from '@/shared/constants/colors';
import type { RecentMatch } from '../types/dashboard.types';

interface RecentMatchCardProps {
  match: RecentMatch;
}

const CARD_SHADOW = {
  shadowColor,
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 4,
  elevation: 2,
} as const;

export const RecentMatchCard = React.memo(function RecentMatchCard({ match }: RecentMatchCardProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push('/(tabs)/matches')}
      accessibilityRole="button"
      accessibilityLabel={`Матч з ${match.partnerName}, рейтинг ${match.score}`}
      className="rounded-2xl bg-white p-3 dark:bg-gray-900"
      style={{ width: 160, ...CARD_SHADOW }}
    >
      <Image
        source={isSafeImageUrl(match.partnerLogo) ? match.partnerLogo : undefined}
        placeholder={DEFAULT_BLURHASH}
        style={{ width: 64, height: 64, borderRadius: 32, alignSelf: 'center' }}
        contentFit="cover"
      />
      <Text
        className="mt-2 text-center text-sm font-semibold text-gray-900 dark:text-white"
        numberOfLines={1}
      >
        {match.partnerName}
      </Text>
      <View className="mt-2 self-center rounded-full bg-blue-100 px-3 py-1 dark:bg-blue-900">
        <Text className="text-xs font-semibold text-blue-600 dark:text-blue-300">
          {match.score}%
        </Text>
      </View>
    </Pressable>
  );
});
