import { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAnalytics } from '@/features/analytics/queries/useAnalytics';
import { PeriodSelector } from '@/features/analytics/components/PeriodSelector';
import { StatsGrid } from '@/features/analytics/components/StatsGrid';
import { DailyChart } from '@/features/analytics/components/DailyChart';
import { TopPartnersList } from '@/features/analytics/components/TopPartnersList';

type Period = 30 | 90;

export default function AnalyticsScreen() {
  const { t } = useTranslation();
  const [days, setDays] = useState<Period>(30);

  const { data, isLoading, isError, refetch, isRefetching } = useAnalytics(days);

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handlePeriodChange = useCallback((value: Period) => {
    setDays(value);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <View className="px-4 pb-2 pt-6">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('analytics.title')}
        </Text>
      </View>

      {/* Period selector — always visible */}
      <PeriodSelector value={days} onChange={handlePeriodChange} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={tabColors.active}
          />
        }
      >
        {isLoading ? (
          <AnalyticsSkeleton />
        ) : isError || !data ? (
          <ErrorState
            message={t('common.loadError')}
            onRetry={() => void refetch()}
          />
        ) : (
          <View className="gap-6">
            <StatsGrid stats={data} />
            <View>
              <Text className="mb-3 px-4 text-base font-bold text-gray-900 dark:text-white">
                {t('analytics.dailyChart')}
              </Text>
              <DailyChart data={data.dailyStats} days={days} />
            </View>
            <TopPartnersList partners={data.topPartners} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function AnalyticsSkeleton() {
  return (
    <View className="gap-6">
      {/* Stats grid skeleton */}
      <View className="gap-3 px-4">
        <View className="flex-row gap-3">
          <Skeleton className="h-24 flex-1 rounded-xl" />
          <Skeleton className="h-24 flex-1 rounded-xl" />
        </View>
        <View className="flex-row gap-3">
          <Skeleton className="h-24 flex-1 rounded-xl" />
          <Skeleton className="h-24 flex-1 rounded-xl" />
        </View>
        <View className="flex-row gap-3">
          <Skeleton className="h-24 flex-1 rounded-xl" />
          <Skeleton className="h-24 flex-1 rounded-xl" />
        </View>
        <Skeleton className="h-24 w-full rounded-xl" />
      </View>

      {/* Chart skeleton */}
      <View className="px-4">
        <Skeleton className="mb-3 h-5 w-36 rounded" />
        <Skeleton className="h-52 w-full rounded-xl" />
      </View>

      {/* Partners skeleton */}
      <View className="px-4">
        <Skeleton className="mb-3 h-5 w-28 rounded" />
        <View className="overflow-hidden rounded-xl">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="mb-px h-16 w-full rounded-none" />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
    flexGrow: 1,
  },
});
