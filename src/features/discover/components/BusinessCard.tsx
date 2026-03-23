import React from 'react';
import { View, Text, ScrollView, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { cn } from '@/shared/lib/cn';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { getScoreClass } from '@/shared/lib/score';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { DiscoverCandidate } from '../types/discover.types';

interface BusinessCardProps {
  candidate: DiscoverCandidate;
  style?: ViewStyle;
}

function BusinessCardInner({ candidate, style }: BusinessCardProps) {
  const { t } = useTranslation();
  const logoSrc = isSafeImageUrl(candidate.logo) ? candidate.logo : null;
  const distanceLabel =
    candidate.distanceKm !== null
      ? t('discover.cityDistance', { city: candidate.city ?? '', km: candidate.distanceKm.toFixed(1) })
      : candidate.city;

  return (
    <View
      testID="card-business"
      className="flex-1 overflow-hidden rounded-3xl bg-white dark:bg-gray-900"
      style={style}
    >
      {/* Top section: logo + basic info */}
      <View className="flex-1 p-5">
        {/* Logo */}
        <View className="items-center pt-4">
          <Image
            source={logoSrc}
            placeholder={DEFAULT_BLURHASH}
            style={{ width: 96, height: 96, borderRadius: 48 }}
            contentFit="cover"
            transition={200}
            accessibilityLabel={`${candidate.name} лого`}
          />
        </View>

        {/* Name */}
        <Text
          testID="text-business-name"
          className="mt-4 text-center text-2xl font-bold text-gray-900 dark:text-white"
          numberOfLines={2}
        >
          {candidate.name}
        </Text>

        {/* Category chip */}
        {candidate.category && (
          <View className="mt-2 flex-row justify-center">
            <View testID="chip-business-category" className="rounded-full bg-indigo-100 px-3 py-1 dark:bg-indigo-900">
              <Text className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                {candidate.category.name}
              </Text>
            </View>
          </View>
        )}

        {/* City + distance */}
        <Text testID="text-business-location" className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
          {distanceLabel}
        </Text>

        {/* Match score badge */}
        <View className="mt-3 flex-row justify-center">
          <View testID="badge-match-score" className={cn('rounded-full px-4 py-1', getScoreClass(candidate.matchScore))}>
            <Text testID="text-match-score" className="text-sm font-bold text-white">
              {t('discover.score', { score: candidate.matchScore })}
            </Text>
          </View>
        </View>

        {/* Match reasons */}
        {(candidate.matchReasons?.length ?? 0) > 0 && (
          <View testID="section-match-reasons" className="mt-4">
            <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Причини
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row"
              contentContainerStyle={{ gap: 6 }}
            >
              {candidate.matchReasons!.map((reason, idx) => (
                <View
                  key={idx}
                  className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800"
                >
                  <Text className="text-xs text-gray-700 dark:text-gray-300">{reason}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Collab type chips at the bottom of the card */}
      {(candidate.collabTypes?.length ?? 0) > 0 && (
        <View testID="section-collab-types" className="rounded-b-3xl bg-black/30 px-3 py-2">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 6 }}
          >
            {candidate.collabTypes!.map((type, idx) => (
              <View
                key={idx}
                className="rounded-full bg-blue-50 px-3 py-1 dark:bg-blue-950"
              >
                <Text className="text-xs text-blue-700 dark:text-blue-300">{type}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

export const BusinessCard = React.memo(BusinessCardInner);
