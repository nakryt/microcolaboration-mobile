import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import type { ListRenderItemInfo } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SkeletonList } from '@/components/ui/Skeleton';
import { UpgradeModal } from '@/components/shared/UpgradeModal';
import { useMatches } from '@/features/matches/queries/useMatches';
import { MatchCard } from '@/features/matches/components/MatchCard';
import { useSubscriptionStore } from '@/stores/useSubscriptionStore';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { NotificationBell } from '@/components/ui/NotificationBell';
import type { Match } from '@/features/matches/types/match.types';

function EmptyState() {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center gap-3 px-8">
      <Text className="text-5xl">🤝</Text>
      <Text className="text-center text-xl font-semibold text-gray-800 dark:text-gray-200">
        {t('matches.empty.title')}
      </Text>
      <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
        {t('matches.empty.subtitle')}
      </Text>
    </View>
  );
}

function MatchSeparator() {
  return <View style={{ height: 10 }} />;
}

export default function MatchesScreen() {
  const { t } = useTranslation();
  const { data: matches, isLoading, isError, refetch, isRefetching } = useMatches();
  const isFreePlan = useSubscriptionStore((s) => s.isFreePlan);

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleLockedPress = useCallback(() => {
    setShowUpgradeModal(true);
  }, []);

  const renderMatchItem = useCallback(
    ({ item }: ListRenderItemInfo<Match>) => (
      <MatchCard
        match={item}
        locked={isFreePlan}
        onLockedPress={isFreePlan ? handleLockedPress : undefined}
      />
    ),
    [isFreePlan, handleLockedPress],
  );

  if (isLoading) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
        <View className="flex-row items-center justify-between px-4 py-3">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">
            {t('matches.header')}
          </Text>
          <NotificationBell />
        </View>
        <View className="px-4">
          <SkeletonList count={3} />
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
        <View className="flex-row items-center justify-between px-4 py-3">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">
            {t('matches.header')}
          </Text>
          <NotificationBell />
        </View>
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-base text-gray-600 dark:text-gray-400">
            {t('matches.loadError')}
          </Text>
          <Pressable
            onPress={() => void refetch()}
            accessibilityRole="button"
            accessibilityLabel={t('matches.retry')}
            className="rounded-xl bg-blue-500 px-6 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="font-semibold text-white">{t('matches.retry')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('matches.header')}
        </Text>
        <NotificationBell />
      </View>

      {/* Free plan upgrade banner */}
      {isFreePlan && (matches?.length ?? 0) > 0 && (
        <Pressable
          onPress={() => setShowUpgradeModal(true)}
          accessibilityRole="button"
          accessibilityLabel={t('matches.upgradeToSeeMatches')}
          className="mx-4 mb-3 flex-row items-center justify-between rounded-xl bg-purple-50 px-4 py-3 dark:bg-purple-900/20"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Text className="text-sm font-medium text-purple-700 dark:text-purple-300">
            {t('matches.upgradeToSeeMatches')}
          </Text>
          <Text className="text-sm font-semibold text-purple-600 dark:text-purple-400">
            {t('matches.upgradeNow')} →
          </Text>
        </Pressable>
      )}

      <FlashList<Match>
        data={matches ?? []}
        keyExtractor={(item) => item.id}
        renderItem={renderMatchItem}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        ItemSeparatorComponent={MatchSeparator}
        ListEmptyComponent={<EmptyState />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            accessibilityLabel={t('matches.header')}
          />
        }
      />

      <UpgradeModal
        visible={showUpgradeModal}
        onDismiss={() => setShowUpgradeModal(false)}
        title={t('matches.upgradeToSeeMatches')}
        description={t('matches.upgradeMatchesDesc')}
      />
    </SafeAreaView>
  );
}
