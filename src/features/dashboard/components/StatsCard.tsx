import { View, Text } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { shadowColor } from '@/shared/constants/colors';

interface StatsCardProps {
  label: string;
  value: number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  loading?: boolean;
}

const trendColor: Record<NonNullable<StatsCardProps['trend']>, string> = {
  up: 'text-green-500',
  down: 'text-red-500',
  neutral: 'text-gray-400',
};

const trendSymbol: Record<NonNullable<StatsCardProps['trend']>, string> = {
  up: '↑',
  down: '↓',
  neutral: '–',
};

const CARD_SHADOW = {
  shadowColor,
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 4,
  elevation: 2,
} as const;

export function StatsCard({ label, value, icon, trend, loading = false }: StatsCardProps) {
  if (loading) {
    return (
      <View
        testID="skeleton-stats-card"
        className="rounded-2xl bg-white p-4 dark:bg-gray-900"
        style={{ minWidth: 140, ...CARD_SHADOW }}
        accessibilityLabel={label}
        accessibilityState={{ busy: true }}
      >
        <Skeleton className="mb-3 h-7 w-16" rounded="md" />
        <Skeleton className="h-3 w-20" rounded="sm" />
      </View>
    );
  }

  return (
    <View
      testID="card-stats"
      className="rounded-2xl bg-white p-4 dark:bg-gray-900"
      style={{ minWidth: 140, ...CARD_SHADOW }}
      accessibilityLabel={`${label}: ${value}`}
    >
      {icon != null && <View className="mb-2">{icon}</View>}
      <View className="flex-row items-end gap-1">
        <Text testID="text-stats-value" className="text-3xl font-bold text-gray-900 dark:text-white">{value}</Text>
        {trend != null && (
          <Text testID="text-stats-trend" className={cn('mb-1 text-sm font-semibold', trendColor[trend])}>
            {trendSymbol[trend]}
          </Text>
        )}
      </View>
      <Text testID="text-stats-label" className="mt-1 text-xs text-gray-500 dark:text-gray-400">{label}</Text>
    </View>
  );
}
