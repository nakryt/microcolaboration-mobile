import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { formatDate } from '@/shared/lib/format';
import { isSafeImageUrl } from '@/shared/lib/images';
import { shadowColor } from '@/shared/constants/colors';
import type { ActiveCollaboration } from '../types/dashboard.types';

import { SAFE_ID_REGEX } from '@/shared/lib/validation';

const CARD_SHADOW = {
  shadowColor,
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 4,
  elevation: 2,
} as const;

interface StatusBadgeProps {
  status: string;
}

function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'active') {
    return (
      <View className="rounded-full bg-green-100 px-2 py-0.5 dark:bg-green-900">
        <Text testID="text-collab-status" className="text-[11px] font-medium text-green-700 dark:text-green-300">{status}</Text>
      </View>
    );
  }
  if (status === 'completed') {
    return (
      <View className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">
        <Text testID="text-collab-status" className="text-[11px] font-medium text-gray-600 dark:text-gray-400">{status}</Text>
      </View>
    );
  }
  // pending / default
  return (
    <View className="rounded-full bg-yellow-100 px-2 py-0.5 dark:bg-yellow-900">
      <Text testID="text-collab-status" className="text-[11px] font-medium text-yellow-700 dark:text-yellow-300">{status}</Text>
    </View>
  );
}

interface CollabCardProps {
  collab: ActiveCollaboration;
}

export const CollabCard = React.memo(function CollabCard({ collab }: CollabCardProps) {
  const router = useRouter();

  return (
    <View testID="card-collab">
    <Pressable
      onPress={() => {
        if (!SAFE_ID_REGEX.test(collab.id)) return;
        // typed-routes: /campaigns/[id] exists at app/campaigns/[id].tsx — cast needed until `npx expo customize` regenerates .expo/types
        router.push(`/campaigns/${collab.id}` as never);
      }}
      accessibilityRole="button"
      accessibilityLabel={`Колаборація з ${collab.partnerName}`}
      className="flex-row items-center gap-3 rounded-2xl bg-white p-4 dark:bg-gray-900"
      style={CARD_SHADOW}
      testID="button-collab-open"
    >
      <Image
        source={isSafeImageUrl(collab.partnerLogo) ? collab.partnerLogo : undefined}
        placeholder={DEFAULT_BLURHASH}
        style={{ width: 48, height: 48, borderRadius: 24 }}
        contentFit="cover"
        accessibilityLabel={`${collab.partnerName} лого`}
      />

      <View className="flex-1 gap-1">
        <Text
          className="text-sm font-semibold text-gray-900 dark:text-white"
          numberOfLines={1}
          testID="text-collab-partner"
        >
          {collab.partnerName}
        </Text>

        <View className="flex-row flex-wrap gap-1.5">
          <View className="rounded-full bg-blue-100 px-2 py-0.5 dark:bg-blue-900">
            <Text className="text-[11px] font-medium text-blue-600 dark:text-blue-300">
              {collab.type}
            </Text>
          </View>
          <StatusBadge status={collab.status} />
          {collab.discountPercent != null && (
            <View className="rounded-full bg-orange-100 px-2 py-0.5 dark:bg-orange-900">
              <Text className="text-[11px] font-medium text-orange-600 dark:text-orange-300">
                -{collab.discountPercent}%
              </Text>
            </View>
          )}
        </View>

        <Text className="text-[11px] text-gray-400 dark:text-gray-500">
          {formatDate(collab.startDate)}
          {collab.endDate != null ? ` – ${formatDate(collab.endDate)}` : ''}
        </Text>
      </View>
    </Pressable>
    </View>
  );
});
