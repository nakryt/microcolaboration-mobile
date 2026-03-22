import { ScrollView, View } from 'react-native';
import { StatsCard } from './StatsCard';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { DashboardStats } from '../types/dashboard.types';

interface StatsRowProps {
  stats: DashboardStats | undefined;
  loading: boolean;
}

export function StatsRow({ stats, loading }: StatsRowProps) {
  const { t } = useTranslation();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16 }}
      testID="row-stats"
    >
      <View className="flex-row gap-3">
        <StatsCard
          label={t('dashboard.stats.activeCollabs')}
          value={stats?.activeCollaborations ?? 0}
          loading={loading}
        />
        <StatsCard
          label={t('dashboard.stats.partners')}
          value={stats?.partners ?? 0}
          loading={loading}
        />
        <StatsCard
          label={t('dashboard.stats.incomingReferrals')}
          value={stats?.incomingReferrals ?? 0}
          loading={loading}
        />
        <StatsCard
          label={t('dashboard.stats.conversions')}
          value={stats?.conversions ?? 0}
          loading={loading}
        />
      </View>
    </ScrollView>
  );
}
