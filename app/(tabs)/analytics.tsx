import { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAnalytics } from '@/features/analytics/queries/useAnalytics';
import { PeriodSelector } from '@/features/analytics/components/PeriodSelector';
import { StatsGrid } from '@/features/analytics/components/StatsGrid';
import { DailyChart } from '@/features/analytics/components/DailyChart';
import { TopPartnersList } from '@/features/analytics/components/TopPartnersList';
import { AnalyticsSkeleton } from '@/features/analytics/components/AnalyticsSkeleton';

type Period = 30 | 90;

export default function AnalyticsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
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
      <View className="flex-row items-center justify-between px-4 pb-2 pt-6">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          className="h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-gray-900"
        >
          <Ionicons name="chevron-back" size={24} color="#374151" />
        </Pressable>
        <Text className="text-xl font-bold text-gray-900 dark:text-white">
          {t('analytics.title')}
        </Text>
        <View className="w-12" />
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
            onRetry={handleRefresh}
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

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
    flexGrow: 1,
  },
});
