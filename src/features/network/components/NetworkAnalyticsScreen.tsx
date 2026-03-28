import { View, Text, Pressable, ActivityIndicator, Alert, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useNetworkAnalytics } from '../queries/useNetworkAnalytics';
import type { NetworkAnalytics } from '../queries/useNetworkAnalytics';
import { ExportButton } from './ExportButton';

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
}

function StatCard({ label, value }: StatCardProps): React.JSX.Element {
  return (
    <View className="flex-1 rounded-xl bg-white p-4 dark:bg-gray-900">
      <Text
        className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400"
        numberOfLines={2}
      >
        {label}
      </Text>
      <Text className="text-2xl font-bold text-gray-900 dark:text-white">{value}</Text>
    </View>
  );
}

// ─── Branch Row ───────────────────────────────────────────────────────────────

type BranchItem = NetworkAnalytics['byBranch'][number];

function BranchRow({ item }: { item: BranchItem }): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
      <Text
        className="text-sm font-semibold text-gray-900 dark:text-white"
        numberOfLines={1}
      >
        {item.businessName}
      </Text>
      <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
        {t('network.analytics.branchStats', {
          collaborations: item.collaborations,
          vouchers: item.vouchersIssued,
          roi: item.roiPercent,
        })}
      </Text>
    </View>
  );
}

// ─── Member Row ───────────────────────────────────────────────────────────────

type MemberItem = NetworkAnalytics['byMember'][number];

function MemberRow({ item }: { item: MemberItem }): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
      <Text
        className="text-sm font-semibold text-gray-900 dark:text-white"
        numberOfLines={1}
      >
        {item.memberName}
      </Text>
      <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
        {t('network.analytics.memberStats', {
          collaborations: item.collaborationsCreated,
          vouchers: item.vouchersIssued,
        })}
      </Text>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export function NetworkAnalyticsScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useNetworkAnalytics();

  const handleExport = async () => {
    // Export is a web-side action — open in browser
    Alert.alert(t('network.analytics.export'), t('network.analytics.noData'));
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
        <Text className="mb-4 text-center text-base text-gray-500 dark:text-gray-400">
          {t('network.analytics.loadError')}
        </Text>
        <Pressable
          onPress={() => void refetch()}
          accessibilityRole="button"
          accessibilityLabel={t('common.retry')}
          testID="network-analytics-retry-btn"
          className="min-h-[48px] items-center justify-center px-6"
        >
          <Text className="text-base font-semibold text-purple-600">
            {t('common.retry')}
          </Text>
        </Pressable>
      </View>
    );
  }

  const formatRevenue = (cents: number) => `$${(cents / 100).toFixed(0)}`;

  const statCards = [
    { label: t('network.analytics.totalCollaborations'), value: String(data.overview.totalCollaborations) },
    { label: t('network.analytics.activeCollaborations'), value: String(data.overview.activeCollaborations) },
    { label: t('network.analytics.vouchersIssued'), value: String(data.overview.totalVouchersIssued) },
    { label: t('network.analytics.vouchersRedeemed'), value: String(data.overview.totalVouchersRedeemed) },
    { label: t('network.analytics.revenue'), value: formatRevenue(data.overview.totalRevenueCents) },
    { label: t('network.analytics.avgRoi'), value: `${data.overview.avgRoiPercent}%` },
  ];

  return (
    // ScrollView replaces FlashList-as-ScrollView pattern (CR-NT06): this screen has no dynamic list,
    // only static content sections rendered in the header. FlashList with empty data is wasteful.
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-950" contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Export button */}
      <View className="flex-row justify-end px-4 pb-4 pt-2">
        <ExportButton onExport={handleExport} />
      </View>

      {/* Overview stat cards — 2-column grid */}
      <Animated.View
        entering={FadeInDown.duration(300).springify()}
        className="mx-4 mb-4 gap-3"
      >
        {statCards.reduce<Array<[typeof statCards[number], typeof statCards[number] | null]>>(
          (rows, card, i) => {
            if (i % 2 === 0) rows.push([card, statCards[i + 1] ?? null]);
            return rows;
          },
          [],
        ).map(([left, right], rowIdx) => (
          <View key={rowIdx} className="flex-row gap-3">
            <StatCard label={left.label} value={left.value} />
            {right ? (
              <StatCard label={right.label} value={right.value} />
            ) : (
              <View className="flex-1" />
            )}
          </View>
        ))}
      </Animated.View>

      {/* ROI summary card */}
      <Animated.View
        entering={FadeInDown.duration(350).delay(50).springify()}
        className="mx-4 mb-6 rounded-xl bg-purple-50 p-4 dark:bg-purple-900/20"
      >
        <Text className="text-xs font-semibold uppercase tracking-wide text-purple-600 dark:text-purple-400">
          {t('network.analytics.avgRoi')}
        </Text>
        <Text className="mt-1 text-3xl font-bold text-purple-700 dark:text-purple-300">
          {data.overview.avgRoiPercent}%
        </Text>
      </Animated.View>

      {/* By Branch section */}
      {data.byBranch.length > 0 && (
        <Animated.View
          entering={FadeInDown.duration(400).delay(100).springify()}
          className="mx-4 mb-6 overflow-hidden rounded-xl bg-white dark:bg-gray-900"
        >
          <Text className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 dark:border-gray-800 dark:text-gray-300">
            {t('network.analytics.byBranch')}
          </Text>
          {data.byBranch.map((item) => (
            <BranchRow key={item.businessId} item={item} />
          ))}
        </Animated.View>
      )}

      {/* By Member section */}
      {data.byMember.length > 0 && (
        <Animated.View
          entering={FadeInDown.duration(450).delay(150).springify()}
          className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900"
        >
          <Text className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 dark:border-gray-800 dark:text-gray-300">
            {t('network.analytics.byMember')}
          </Text>
          {data.byMember.map((item) => (
            <MemberRow key={item.memberId} item={item} />
          ))}
        </Animated.View>
      )}

      {data.byBranch.length === 0 && data.byMember.length === 0 && (
        <View className="mx-4 items-center py-8">
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            {t('network.analytics.noData')}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
