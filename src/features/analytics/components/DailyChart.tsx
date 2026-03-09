import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { CartesianChart, Line } from 'victory-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';
import type { DailyDataPoint } from '@/shared/api/analytics';

interface DailyChartProps {
  data: DailyDataPoint[];
  days: number;
}

// CartesianChart requires Record<string, unknown> — define the chart row type accordingly.
type ChartRow = Record<string, unknown> & {
  x: number;
  incoming: number;
  outgoing: number;
};

export const DailyChart = React.memo(function DailyChart({ data, days }: DailyChartProps) {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const axisColor = isDark ? '#6b7280' : '#9ca3af';
  const gridColor = isDark ? '#1f2937' : '#f3f4f6';

  const chartData: ChartRow[] = data.map((point, index) => ({
    x: index,
    incoming: point.incoming,
    outgoing: point.outgoing,
  }));

  if (chartData.length === 0) {
    return (
      <View className="mx-4 items-center justify-center rounded-xl bg-white py-10 dark:bg-gray-900">
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          {t('analytics.noChartData')}
        </Text>
      </View>
    );
  }

  return (
    <View
      className="mx-4 rounded-xl bg-white p-4 dark:bg-gray-900"
      accessibilityLabel={t('analytics.chartAccessibility', { days: String(days) })}
      accessibilityRole="image"
    >
      {/* Legend */}
      <View className="mb-3 flex-row gap-4">
        <View className="flex-row items-center gap-1.5">
          <View style={[styles.legendDot, { backgroundColor: tabColors.active }]} />
          <Text className="text-xs text-gray-600 dark:text-gray-400">
            {t('analytics.incoming')}
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <View style={[styles.legendDot, { backgroundColor: '#3b82f6' }]} />
          <Text className="text-xs text-gray-600 dark:text-gray-400">
            {t('analytics.outgoing')}
          </Text>
        </View>
      </View>

      {/* Chart */}
      <View style={styles.chartContainer}>
        <CartesianChart
          data={chartData}
          xKey="x"
          yKeys={['incoming', 'outgoing']}
          axisOptions={{
            tickCount: { x: 5, y: 4 },
            labelColor: axisColor,
            lineColor: gridColor,
          }}
        >
          {({ points }) => (
            <>
              <Line
                points={points.incoming}
                color={tabColors.active}
                strokeWidth={2}
                animate={{ type: 'timing', duration: 400 }}
              />
              <Line
                points={points.outgoing}
                color="#3b82f6"
                strokeWidth={2}
                animate={{ type: 'timing', duration: 400 }}
              />
            </>
          )}
        </CartesianChart>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chartContainer: {
    height: 220,
  },
});
