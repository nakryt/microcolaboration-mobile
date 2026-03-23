import React, { useCallback } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { cn } from '@/shared/lib/cn';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { formatDate } from '@/shared/lib/format';
import { getScoreClass } from '@/shared/lib/score';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { upgradeColors } from '@/shared/constants/colors';
import type { Match } from '../types/match.types';

const PARTNER_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

interface MatchCardProps {
  match: Match;
  /** When true, navigation is disabled and a lock overlay is shown */
  locked?: boolean;
  /** Called when the locked card is pressed — used to show an upgrade prompt */
  onLockedPress?: () => void;
}

function MatchCardInner({ match, locked = false, onLockedPress }: MatchCardProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const lockIconColor = colorScheme === 'dark' ? upgradeColors.iconDark : upgradeColors.iconLight;
  const logoSrc = isSafeImageUrl(match.partnerLogo) ? match.partnerLogo : null;

  const handlePress = useCallback(() => {
    if (locked) {
      onLockedPress?.();
      return;
    }
    if (!PARTNER_ID_REGEX.test(match.partnerId)) return;
    router.push(`/matches/${match.partnerId}`);
  }, [match.partnerId, router, locked, onLockedPress]);

  return (
    <View testID="card-match" className="overflow-hidden rounded-2xl">
      <Pressable
        testID="button-match-open"
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={
          locked
            ? t('matches.upgradeToSeeMatches')
            : t('matches.matchWith', { name: match.partnerName })
        }
        className={cn(
          'flex-row items-center gap-3 bg-white px-4 py-3 dark:bg-gray-900',
          locked && 'opacity-60',
        )}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : locked ? 0.6 : 1 })}
      >
        {/* Avatar */}
        <Image
          source={logoSrc}
          placeholder={DEFAULT_BLURHASH}
          style={{ width: 112, height: 112, borderRadius: 56 }}
          contentFit="cover"
          transition={200}
          accessibilityLabel={locked ? t('matches.lockedAvatar') : t('matches.partnerAvatar', { name: match.partnerName })}
          blurRadius={locked ? 10 : 0}
        />

        {/* Info */}
        <View className="flex-1">
          <Text
            testID="text-match-partner-name"
            className="font-semibold text-gray-900 dark:text-white"
            numberOfLines={1}
            accessibilityElementsHidden={locked}
            importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}
          >
            {locked ? '••••••••' : match.partnerName}
          </Text>
          <Text testID="text-match-date" className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {locked ? '••••••••' : formatDate(match.matchedAt)}
          </Text>
        </View>

        {/* Score badge or lock icon */}
        {locked ? (
          <View testID="badge-match-locked" className="h-8 w-8 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
            <Ionicons name="lock-closed" size={16} color={lockIconColor} />
          </View>
        ) : (
          <View testID="badge-match-score" className={cn('rounded-full px-3 py-1', getScoreClass(match.score))}>
            <Text testID="text-match-score" className="text-xs font-bold text-white">{match.score}%</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

export const MatchCard = React.memo(MatchCardInner);
