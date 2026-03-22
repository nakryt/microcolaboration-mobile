import React from 'react';
import { View, Text } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useVoucherStats } from '../hooks/useVoucherStats';
import type { QrCode } from '@/shared/api/collaborations';

interface StatRowProps {
  label: string;
  value: number;
  testID?: string;
}

function StatRow({ label, value, testID }: StatRowProps) {
  return (
    <View className="flex-row items-center justify-between py-2">
      <Text className="text-sm text-gray-600 dark:text-gray-400">{label}</Text>
      <Text testID={testID} className="text-sm font-semibold text-gray-900 dark:text-white">
        {value.toLocaleString()}
      </Text>
    </View>
  );
}

interface VoucherStatsCardProps {
  collaborationId: string;
  qrCodes: QrCode[];
}

export function VoucherStatsCard({ collaborationId, qrCodes }: VoucherStatsCardProps) {
  const { t } = useTranslation();
  const { data: stats, isLoading } = useVoucherStats(collaborationId);

  const totalScans = qrCodes.reduce((sum, qr) => sum + qr.totalScans, 0);
  const uniqueScans = qrCodes.reduce((sum, qr) => sum + qr.uniqueScans, 0);

  return (
    <Card testID="card-voucher-stats" className="gap-2">
      <Text className="text-base font-semibold text-gray-900 dark:text-white">
        {t('collaborations.detail.voucherStats')}
      </Text>

      <View className="border-t border-gray-100 dark:border-gray-800">
        <StatRow label={t('collaborations.detail.totalScans')} value={totalScans} />
        <View className="h-px bg-gray-100 dark:bg-gray-800" />
        <StatRow label={t('collaborations.detail.uniqueScans')} value={uniqueScans} />
      </View>

      {isLoading ? (
        <View className="gap-2 border-t border-gray-100 pt-2 dark:border-gray-800">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </View>
      ) : stats ? (
        <View className="gap-0 border-t border-gray-100 dark:border-gray-800">
          <StatRow label={t('vouchers.issued')} value={stats.totalIssued} testID="text-issued-count" />
          <View className="h-px bg-gray-100 dark:bg-gray-800" />
          <StatRow label={t('vouchers.redeemed')} value={stats.totalRedeemed} testID="text-redeemed-count" />
        </View>
      ) : null}
    </Card>
  );
}
