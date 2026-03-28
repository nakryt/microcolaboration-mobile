import { useCallback } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';
import type { ListRenderItemInfo } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useAuditLog } from '../queries/useAuditLog';
import type { AuditLogEntry } from '@/api/audit';

// ─── Action label map ──────────────────────────────────────────────────────────

const AUDIT_ACTION_LABELS: Record<string, string> = {
  'member.invited': 'Member Invited',
  'member.removed': 'Member Removed',
  'member.role_updated': 'Member Role Updated',
  'collaboration.created': 'Collaboration Created',
  'collaboration.accepted': 'Collaboration Accepted',
  'collaboration.completed': 'Collaboration Completed',
  'collaboration.cancelled': 'Collaboration Cancelled',
  'voucher.issued': 'Voucher Issued',
  'voucher.claimed': 'Voucher Claimed',
  'voucher.redeemed': 'Voucher Redeemed',
  'branding.updated': 'Branding Updated',
  'api_key.created': 'API Key Created',
  'api_key.revoked': 'API Key Revoked',
  'webhook.created': 'Webhook Created',
  'webhook.deleted': 'Webhook Deleted',
  'organization.updated': 'Organization Updated',
};

// ─── Row ──────────────────────────────────────────────────────────────────────

function AuditLogRow({ item }: { item: AuditLogEntry }): React.JSX.Element {
  const { t } = useTranslation();
  const date = new Date(item.createdAt);
  const dateString = date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const actor = item.actorName ?? item.actorEmail ?? '—';
  const knownLabel = AUDIT_ACTION_LABELS[item.action];

  return (
    <View className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
      <View className="mb-1 flex-row items-center gap-1.5">
        {!knownLabel && (
          <Ionicons name="warning-outline" size={12} color="#f59e0b" />
        )}
        <Text
          className="flex-1 text-sm font-semibold text-gray-900 dark:text-white"
          numberOfLines={1}
        >
          {knownLabel ?? `${t('network.auditLog.unknownAction')}: ${item.action}`}
        </Text>
      </View>
      <Text className="text-xs text-gray-500 dark:text-gray-400">{actor}</Text>
      <Text className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">{dateString}</Text>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export function AuditLogScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useAuditLog();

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
        <Pressable
          onPress={() => void refetch()}
          accessibilityRole="button"
          accessibilityLabel={t('common.retry')}
          testID="network-audit-retry-btn"
          className="min-h-[48px] items-center justify-center px-6"
        >
          <Text className="text-base font-semibold text-purple-600">
            {t('common.retry')}
          </Text>
        </Pressable>
      </View>
    );
  }

  const allEntries = data.pages.flatMap((p) => p.data);

  if (allEntries.length === 0) {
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
          data={allEntries}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              void fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            hasNextPage ? (
              <View className="items-center py-4">
                {isFetchingNextPage ? (
                  <ActivityIndicator />
                ) : (
                  <Pressable
                    onPress={() => void fetchNextPage()}
                    accessibilityRole="button"
                    accessibilityLabel={t('network.auditLog.loadMore')}
                    testID="network-audit-load-more-btn"
                    className="min-h-[48px] items-center justify-center px-6"
                  >
                    <Text className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                      {t('network.auditLog.loadMore')}
                    </Text>
                  </Pressable>
                )}
              </View>
            ) : null
          }
        />
      </View>
    </Animated.View>
  );
}
