import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { formatDate } from '@/shared/lib/format';
import { VoucherStatusBadge } from './VoucherStatusBadge';
import type { Voucher } from '@/shared/api/vouchers';

interface VoucherListItemProps {
  voucher: Voucher;
  onPress?: (voucher: Voucher) => void;
}

export const VoucherListItem = React.memo(function VoucherListItem({
  voucher,
  onPress,
}: VoucherListItemProps) {
  const { t } = useTranslation();

  function handlePress() {
    onPress?.(voucher);
  }

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${voucher.code} ${voucher.discountPercent}% ${t('vouchers.discount', { percent: voucher.discountPercent })}`}
      className="active:opacity-75"
      testID="item-voucher"
    >
      <Card className="gap-2">
        {/* Top row: code + discount badge */}
        <View className="flex-row items-center justify-between">
          <Text className="font-mono text-base font-bold tracking-widest text-gray-900 dark:text-white" testID="text-voucher-title">
            {voucher.code}
          </Text>
          <Badge
            label={t('vouchers.discount', { percent: String(voucher.discountPercent) })}
            variant="success"
          />
        </View>

        {/* Status */}
        <View className="flex-row items-center gap-2">
          <VoucherStatusBadge status={voucher.status} />
        </View>

        {/* Dates */}
        <View className="gap-0.5">
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            {t('vouchers.issuedAt', { date: formatDate(voucher.issuedAt) })}
          </Text>
          {voucher.expiresAt ? (
            <Text className="text-xs text-gray-500 dark:text-gray-400">
              {t('vouchers.expiresAt', { date: formatDate(voucher.expiresAt) })}
            </Text>
          ) : null}
          {voucher.redeemedAt ? (
            <Text className="text-xs text-blue-500 dark:text-blue-400">
              {t('vouchers.redeemedAt', { date: formatDate(voucher.redeemedAt) })}
            </Text>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
});
