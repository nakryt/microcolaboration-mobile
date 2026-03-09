import React from 'react';
import { View } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { DashboardStats } from '@/shared/api/analytics';
import { StatCard } from './StatCard';

interface StatsGridProps {
  stats: DashboardStats;
}

export const StatsGrid = React.memo(function StatsGrid({ stats }: StatsGridProps) {
  const { t } = useTranslation();

  const revenueFormatted = stats.estimatedRevenue.toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });

  const conversionRateSuffix = `${stats.conversionRate.toFixed(1)}%`;

  return (
    <View className="gap-3 px-4">
      {/* Row 1 */}
      <View className="flex-row gap-3">
        <StatCard
          label={t('analytics.totalCollaborations')}
          value={stats.totalCollaborations}
          icon="🤝"
        />
        <StatCard
          label={t('analytics.activeCollaborations')}
          value={stats.activeCollaborations}
          icon="✅"
        />
      </View>

      {/* Row 2 */}
      <View className="flex-row gap-3">
        <StatCard
          label={t('analytics.totalPartners')}
          value={stats.totalPartners}
          icon="👥"
        />
        <StatCard
          label={t('analytics.incomingReferrals')}
          value={stats.incomingReferrals}
          icon="📥"
        />
      </View>

      {/* Row 3 */}
      <View className="flex-row gap-3">
        <StatCard
          label={t('analytics.outgoingReferrals')}
          value={stats.outgoingReferrals}
          icon="📤"
        />
        <StatCard
          label={t('analytics.conversions')}
          value={stats.conversions}
          icon="🎯"
          suffix={conversionRateSuffix}
        />
      </View>

      {/* Row 4 — Revenue (full width) */}
      <StatCard
        label={t('analytics.estimatedRevenue')}
        value={`$${revenueFormatted}`}
        icon="💰"
      />
    </View>
  );
});
