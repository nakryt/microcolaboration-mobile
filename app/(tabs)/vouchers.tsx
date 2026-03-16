import { useState, useCallback } from 'react';
import { View, Text, RefreshControl, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';
import { Tabs, type TabItem } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { VoucherListItem } from '@/features/vouchers/components/VoucherListItem';
import { VoucherRedeemSheet } from '@/features/vouchers/components/VoucherRedeemSheet';
import { useIssuedVouchers } from '@/features/vouchers/queries/useIssuedVouchers';
import { useRedeemableVouchers } from '@/features/vouchers/queries/useRedeemableVouchers';
import type { Voucher } from '@/shared/api/vouchers';

type TabKey = 'issued' | 'redeemable';

export default function VouchersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('issued');
  const [redeemSheetVisible, setRedeemSheetVisible] = useState(false);

  const tabs: TabItem[] = [
    { key: 'issued', label: t('vouchers.issuedTab') },
    { key: 'redeemable', label: t('vouchers.redeemableTab') },
  ];

  const issuedQuery = useIssuedVouchers(undefined, { enabled: activeTab === 'issued' });
  const redeemableQuery = useRedeemableVouchers(undefined, { enabled: activeTab === 'redeemable' });

  const activeQuery = activeTab === 'issued' ? issuedQuery : redeemableQuery;
  const vouchers: Voucher[] = activeQuery.data?.data ?? [];

  const handleRefresh = useCallback(() => {
    void activeQuery.refetch();
  }, [activeQuery]);

  const renderItem = useCallback(
    ({ item }: { item: Voucher }) => <VoucherListItem voucher={item} />,
    [],
  );

  const keyExtractor = useCallback((item: Voucher) => item.id, []);

  const renderEmpty = useCallback(() => {
    if (activeQuery.isLoading) {
      return (
        <View className="gap-3 px-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </View>
      );
    }
    if (activeQuery.isError) {
      return (
        <ErrorState
          message={t('common.loadError')}
          onRetry={() => void activeQuery.refetch()}
        />
      );
    }
    return (
      <EmptyState
        icon="🎟️"
        title={
          activeTab === 'issued'
            ? t('vouchers.emptyIssued')
            : t('vouchers.emptyRedeemable')
        }
      />
    );
  }, [activeQuery, activeTab, t]);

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
          {t('vouchers.title')}
        </Text>

        <View className="w-12" />
      </View>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        activeKey={activeTab}
        onTabChange={(key) => setActiveTab(key as TabKey)}
        className="mb-2"
      />

      {/* List */}
      <FlashList
        data={vouchers}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={activeQuery.isRefetching}
            onRefresh={handleRefresh}
            tintColor={tabColors.active}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Redeem Button */}
      <Pressable
        onPress={() => setRedeemSheetVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={t('vouchers.redeem.title')}
        style={[styles.fab, { bottom: Math.max(insets.bottom, 16) + 8 }]}
        className="absolute right-6 rounded-full bg-indigo-500 px-6 py-4 shadow-md active:opacity-75"
      >
        <Text className="text-sm font-bold text-white">{t('vouchers.redeem.title')}</Text>
      </Pressable>

      {/* Redeem modal */}
      <VoucherRedeemSheet
        visible={redeemSheetVisible}
        onClose={() => setRedeemSheetVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 96,
    gap: 12,
  },
  fab: {
    position: 'absolute',
    right: 24,
  },
});
