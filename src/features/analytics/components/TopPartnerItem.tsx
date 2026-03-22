import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';
import type { TopPartner } from '@/shared/api/analytics';

interface TopPartnerItemProps {
  partner: TopPartner;
  index: number;
}

export const TopPartnerItem = React.memo(function TopPartnerItem({
  partner,
  index,
}: TopPartnerItemProps) {
  const { t } = useTranslation();

  const accessibilityLabel = t('analytics.partnerStats', {
    name: partner.businessName,
    sent: String(partner.sentToYou),
    received: String(partner.youSent),
    rate: (partner.conversionRate ?? 0).toFixed(1),
  });

  return (
    <View
      testID="item-partner"
      className="flex-row items-center gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-800"
      accessible
      accessibilityLabel={accessibilityLabel}
    >
      {/* Rank */}
      <View
        className="h-8 w-8 items-center justify-center rounded-full"
        style={{ backgroundColor: `${tabColors.active}1A` }}
      >
        <Text testID="text-partner-rank" className="text-sm font-bold" style={{ color: tabColors.active }}>
          {index + 1}
        </Text>
      </View>

      {/* Name */}
      <Text
        testID="text-partner-name"
        className="flex-1 text-sm font-semibold text-gray-900 dark:text-white"
        numberOfLines={1}
      >
        {partner.businessName}
      </Text>

      {/* Stats */}
      <View className="items-end gap-0.5">
        <View className="flex-row gap-3">
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            {t('analytics.sentToYou')}:{' '}
            <Text className="font-semibold text-gray-700 dark:text-gray-200">
              {partner.sentToYou}
            </Text>
          </Text>
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            {t('analytics.youSent')}:{' '}
            <Text className="font-semibold text-gray-700 dark:text-gray-200">
              {partner.youSent}
            </Text>
          </Text>
        </View>
        <Text className="text-xs font-medium" style={{ color: tabColors.active }}>
          {(partner.conversionRate ?? 0).toFixed(1)}% {t('analytics.conversionRate')}
        </Text>
      </View>
    </View>
  );
});
