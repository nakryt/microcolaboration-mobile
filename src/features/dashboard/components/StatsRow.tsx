import { ScrollView, View } from 'react-native';
import { StatsCard } from './StatsCard';
import type { DashboardStats } from '../types/dashboard.types';

interface StatsRowProps {
  stats: DashboardStats | undefined;
  loading: boolean;
}

export function StatsRow({ stats, loading }: StatsRowProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16 }}
    >
      <View className="flex-row gap-3">
        <StatsCard
          label="Активні колаборації"
          value={stats?.activeCollaborations ?? 0}
          loading={loading}
        />
        <StatsCard
          label="Партнери"
          value={stats?.partners ?? 0}
          loading={loading}
        />
        <StatsCard
          label="Вхідні реферали"
          value={stats?.incomingReferrals ?? 0}
          loading={loading}
        />
        <StatsCard
          label="Конверсії"
          value={stats?.conversions ?? 0}
          loading={loading}
        />
      </View>
    </ScrollView>
  );
}
