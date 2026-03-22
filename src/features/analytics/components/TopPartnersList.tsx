import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { TopPartner } from '@/shared/api/analytics';
import { TopPartnerItem } from './TopPartnerItem';

interface TopPartnersListProps {
  /** Backend returns max 5 partners — .map() is safe without virtualization */
  partners: TopPartner[];
}

export const TopPartnersList = React.memo(function TopPartnersList({
  partners,
}: TopPartnersListProps) {
  const { t } = useTranslation();

  return (
    <View className="mx-4">
      {/* Section header */}
      <Text className="mb-3 text-base font-bold text-gray-900 dark:text-white">
        {t('analytics.topPartners')}
      </Text>

      <View testID="list-partners" className="overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        {partners.length === 0 ? (
          <View className="items-center px-4 py-10">
            <Text testID="text-empty-partners" className="text-sm text-gray-500 dark:text-gray-400">
              {t('analytics.noPartners')}
            </Text>
          </View>
        ) : (
          partners.map((partner, index) => (
            <TopPartnerItem key={partner.businessId} partner={partner} index={index} />
          ))
        )}
      </View>
    </View>
  );
});
