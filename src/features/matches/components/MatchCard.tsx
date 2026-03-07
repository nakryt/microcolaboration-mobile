import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { cn } from '@/shared/lib/cn';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { formatDate } from '@/shared/lib/format';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { Match } from '../types/match.types';

const PARTNER_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

interface MatchCardProps {
  match: Match;
}

function getScoreClass(score: number): string {
  if (score >= 70) return 'bg-green-500';
  if (score >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
}

function MatchCardInner({ match }: MatchCardProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const logoSrc = isSafeImageUrl(match.partnerLogo) ? match.partnerLogo : null;

  function handlePress() {
    if (!PARTNER_ID_REGEX.test(match.partnerId)) return;
    router.push(`/matches/${match.partnerId}`);
  }

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={t('matches.matchWith', { name: match.partnerName })}
      className="flex-row items-center gap-3 rounded-2xl bg-white px-4 py-3 dark:bg-gray-900"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {/* Avatar */}
      <Image
        source={logoSrc}
        placeholder={DEFAULT_BLURHASH}
        style={{ width: 56, height: 56, borderRadius: 28 }}
        contentFit="cover"
        transition={200}
        accessibilityLabel={`${match.partnerName} аватар`}
      />

      {/* Info */}
      <View className="flex-1">
        <Text className="font-semibold text-gray-900 dark:text-white" numberOfLines={1}>
          {match.partnerName}
        </Text>
        <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
          {formatDate(match.matchedAt)}
        </Text>
      </View>

      {/* Score badge */}
      <View className={cn('rounded-full px-3 py-1', getScoreClass(match.score))}>
        <Text className="text-xs font-bold text-white">{match.score}%</Text>
      </View>
    </Pressable>
  );
}

export const MatchCard = React.memo(MatchCardInner);
