import { useCallback } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';
import type { ListRenderItemInfo } from '@shopify/flash-list';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useAuditLog } from '../queries/useAuditLog';
import type { AuditLogEntry } from '@/api/audit';

function AuditLogRow({ item }: { item: AuditLogEntry }): React.JSX.Element {
  const date = new Date(item.createdAt);
  const dateString = date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const actor = item.actorName ?? item.actorEmail ?? '—';

  return (
    <View className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
      <Text className="mb-1 text-sm font-semibold text-gray-900 dark:text-white" numberOfLines={1}>
        {item.action}
      </Text>
      <Text className="text-xs text-gray-500 dark:text-gray-400">{actor}</Text>
      <Text className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">{dateString}</Text>
    </View>
  );
}

export function AuditLogScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useAuditLog();

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<AuditLogEntry>) => <AuditLogRow item={item} />,
    [],
  );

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
          {t('network.auditLog.description')}
        </Text>
        <Text
          onPress={() => void refetch()}
          className="text-base font-semibold text-purple-600"
          accessibilityRole="button"
        >
          {t('common.retry')}
        </Text>
      </View>
    );
  }

  if (data.data.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          {t('network.auditLog.noEntries')}
        </Text>
      </View>
    );
  }

  return (
    <Animated.View entering={FadeInDown.duration(300).springify()} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <View className="mx-4 mt-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        <FlashList
          data={data.data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      </View>
    </Animated.View>
  );
}
