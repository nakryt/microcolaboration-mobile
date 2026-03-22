import { useMemo } from 'react';
import { View, Text } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { VoucherStatus } from '@/shared/api/vouchers';

interface VoucherStatusBadgeProps {
  status: VoucherStatus;
  className?: string;
}

const STATUS_STYLES: Record<VoucherStatus, { container: string; text: string }> = {
  pending_claim: {
    container: 'bg-amber-100 dark:bg-amber-900/40',
    text: 'text-amber-700 dark:text-amber-300',
  },
  active: {
    container: 'bg-green-100 dark:bg-green-900/40',
    text: 'text-green-700 dark:text-green-300',
  },
  redeemed: {
    container: 'bg-blue-100 dark:bg-blue-900/40',
    text: 'text-blue-700 dark:text-blue-300',
  },
  expired: {
    container: 'bg-gray-100 dark:bg-gray-800',
    text: 'text-gray-500 dark:text-gray-400',
  },
  cancelled: {
    container: 'bg-red-100 dark:bg-red-900/40',
    text: 'text-red-700 dark:text-red-300',
  },
};

export function VoucherStatusBadge({ status, className }: VoucherStatusBadgeProps) {
  const { t } = useTranslation();
  const styles = STATUS_STYLES[status] ?? STATUS_STYLES.cancelled;

  // CR-V15: memoize label map — rebuilds only when locale changes
  const STATUS_LABELS = useMemo<Record<VoucherStatus, string>>(
    () => ({
      pending_claim: t('vouchers.statusPendingClaim'),
      active: t('vouchers.statusActive'),
      redeemed: t('vouchers.statusRedeemed'),
      expired: t('vouchers.statusExpired'),
      cancelled: t('vouchers.statusCancelled'),
    }),
    [t],
  );

  return (
    <View
      className={cn('rounded-full px-2.5 py-0.5', styles.container, className)}
      accessibilityRole="text"
      testID="badge-voucher-status"
    >
      <Text className={cn('text-xs font-semibold', styles.text)} testID="text-status-label">
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}
