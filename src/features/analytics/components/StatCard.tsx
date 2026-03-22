import React from 'react';
import { View, Text } from 'react-native';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  suffix?: string;
}

export const StatCard = React.memo(function StatCard({
  label,
  value,
  icon,
  suffix,
}: StatCardProps) {
  const a11yLabel = suffix ? `${label}: ${value} (${suffix})` : `${label}: ${value}`;

  return (
    <View
      testID="card-stat"
      className="flex-1 rounded-xl bg-white p-4 dark:bg-gray-900"
      accessible
      accessibilityRole="text"
      accessibilityLabel={a11yLabel}
    >
      {icon ? (
        <Text className="mb-1 text-2xl" accessibilityElementsHidden>
          {icon}
        </Text>
      ) : null}
      <View className="flex-row items-baseline gap-1">
        <Text testID="text-stat-value" className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </Text>
        {suffix ? (
          <Text testID="text-stat-suffix" className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {suffix}
          </Text>
        ) : null}
      </View>
      <Text testID="text-stat-label" className="mt-1 text-xs text-gray-500 dark:text-gray-400" numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
});
