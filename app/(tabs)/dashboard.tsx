import { useState, useCallback } from 'react';
import { ScrollView, View, Text, Pressable, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDashboardSummary } from '@/features/dashboard/queries/useDashboardSummary';
import { DashboardHeader } from '@/features/dashboard/components/DashboardHeader';
import { StatsRow } from '@/features/dashboard/components/StatsRow';
import { RecentMatchesSection } from '@/features/dashboard/components/RecentMatchesSection';
import { ActiveCollabsSection } from '@/features/dashboard/components/ActiveCollabsSection';
import { QuickAccessButtons } from '@/features/dashboard/components/QuickAccessButtons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useNotificationSSE } from '@/shared/hooks/useNotificationSSE';

function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <View className="items-center gap-4 px-4 py-8">
      <Ionicons name="warning-outline" size={40} color="#9ca3af" />
      <Text className="text-center text-base text-gray-500 dark:text-gray-400">
        {t('dashboard.loadError')}
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.retry')}
        className="rounded-xl bg-blue-500 px-6 py-3"
      >
        <Text className="text-sm font-semibold text-white">{t('dashboard.retry')}</Text>
      </Pressable>
    </View>
  );
}

export default function DashboardScreen() {
  useNotificationSSE();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { data, isLoading, isError, refetch } = useDashboardSummary();

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => void handleRefresh()} />
        }
        accessibilityState={{ busy: isRefreshing }}
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerClassName="pb-6 gap-6"
      >
        <DashboardHeader />

        {isError && data == null && <ErrorState onRetry={() => void refetch()} />}

        <StatsRow stats={data?.stats} loading={isLoading} />

        <RecentMatchesSection
          matches={data?.recentMatches ?? []}
          loading={isLoading}
        />

        <ActiveCollabsSection
          collabs={data?.activeCollaborations ?? []}
          loading={isLoading}
        />

        <QuickAccessButtons />
      </ScrollView>
    </SafeAreaView>
  );
}
