import { useState, useCallback } from 'react';
import { View, Text, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { CollaborationListItem } from '@/features/collaborations/components/CollaborationListItem';
import { useCollaborations } from '@/features/collaborations/hooks/useCollaborations';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { CollaborationStatus, Collaboration } from '@/shared/api/collaborations';

/** Only the statuses that appear as tabs in the filter bar */
type FilterTabKey = 'all' | 'active' | 'proposed' | 'completed' | 'cancelled';

const FILTER_TABS: FilterTabKey[] = ['all', 'active', 'proposed', 'completed', 'cancelled'];

function ListSeparator() {
  return <View className="h-3" />;
}

function CollaborationsListSkeleton() {
  return (
    <View className="gap-3 px-4 pt-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full" rounded="lg" />
      ))}
    </View>
  );
}

export default function CampaignsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTabKey>('all');

  const statusFilter: CollaborationStatus | undefined =
    activeTab === 'all' ? undefined : activeTab;

  const { data, isLoading, isError, refetch, isRefetching } = useCollaborations(statusFilter);

  const tabs: TabItem[] = FILTER_TABS.map((key) => ({
    key,
    label: t(`collaborations.tabs.${key}`),
  }));

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const renderItem = useCallback(
    ({ item }: { item: Collaboration }) => (
      <View className="px-4">
        <CollaborationListItem collaboration={item} />
      </View>
    ),
    [],
  );

  const keyExtractor = useCallback((item: Collaboration) => item.id, []);

  // FlashList v2 uses overrideItemLayout instead of estimatedItemSize
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const overrideItemLayout = useCallback((layout: any) => {
    layout.size = 88;
  }, []);

  const emptyTitle =
    activeTab === 'all'
      ? t('collaborations.empty')
      : t('collaborations.emptyFiltered', {
          status: t(`collaborations.tabs.${activeTab}`),
        });

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Stack.Screen
        options={{
          title: t('collaborations.title'),
          headerShown: true,
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/qr-scanner')}
              accessibilityRole="button"
              accessibilityLabel={t('qr.scanner.title')}
              className="mr-2 rounded-full bg-indigo-50 px-3 py-1.5 active:bg-indigo-100 dark:bg-indigo-950 dark:active:bg-indigo-900"
            >
              <Text className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                {t('qr.scanner.title')}
              </Text>
            </Pressable>
          ),
        }}
      />

      <Tabs
        tabs={tabs}
        activeKey={activeTab}
        onTabChange={(key) => setActiveTab(key as FilterTabKey)}
        className="bg-white dark:bg-gray-900"
      />

      <View className="h-px bg-gray-200 dark:bg-gray-800" />

      {isLoading ? (
        <CollaborationsListSkeleton />
      ) : isError ? (
        <ErrorState
          message={t('common.loadError')}
          onRetry={handleRefresh}
          retryLabel={t('common.retry')}
        />
      ) : (
        <FlashList
          data={data ?? []}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          overrideItemLayout={overrideItemLayout}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
          ItemSeparatorComponent={ListSeparator}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={<EmptyState title={emptyTitle} />}
        />
      )}
    </SafeAreaView>
  );
}
