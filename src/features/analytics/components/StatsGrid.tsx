import React from 'react';
import { View } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { DashboardStats } from '@/shared/api/analytics';
import { StatCard } from './StatCard';

interface StatsGridProps {
  stats: DashboardStats;
}

export const StatsGrid = React.memo(function StatsGrid({ stats }: StatsGridProps) {
  const { t, i18n } = useTranslation();

  const revenue = stats.estimatedRevenue ?? 0;
  // CR-AN02: use Intl.NumberFormat with current locale for currency formatting
  const revenueFormatted = new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(revenue);
  const conversionRate = stats.conversionRate ?? 0;
  const conversionRateSuffix = `${conversionRate.toFixed(1)}%`;

  return (
    <View testID="grid-stats" className="gap-3 px-4">
      {/* Row 1 */}
      <View className="flex-row gap-3">
        <StatCard
          label={t('analytics.totalCollaborations')}
          value={stats.totalCollaborations ?? 0}
          icon="🤝"
        />
        <StatCard
          label={t('analytics.activeCollaborations')}
          value={stats.activeCollaborations ?? 0}
          icon="✅"
        />
      </View>

      {/* Row 2 */}
      <View className="flex-row gap-3">
        <StatCard
          label={t('analytics.totalPartners')}
          value={stats.totalPartners ?? 0}
          icon="👥"
        />
        <StatCard
          label={t('analytics.incomingReferrals')}
          value={stats.incomingReferrals ?? 0}
          icon="📥"
        />
      </View>

      {/* Row 3 */}
      <View className="flex-row gap-3">
        <StatCard
          label={t('analytics.outgoingReferrals')}
          value={stats.outgoingReferrals ?? 0}
          icon="📤"
        />
        <StatCard
          label={t('analytics.conversions')}
          value={stats.conversions ?? 0}
          icon="🎯"
          suffix={conversionRateSuffix}
        />
      </View>

      {/* Row 4 — Revenue (full width) */}
      <StatCard
        label={t('analytics.estimatedRevenue')}
        value={revenueFormatted}
        icon="💰"
      />
    </View>
  );
});
