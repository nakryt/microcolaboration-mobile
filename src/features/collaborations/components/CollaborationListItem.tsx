import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { isSafeImageUrl } from '@/shared/lib/images';
import { formatDate } from '@/shared/lib/format';
import { cn } from '@/shared/lib/cn';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { toStatusType } from '../utils/statusMapping';
import type { Collaboration, CollaborationStatus } from '@/shared/api/collaborations';

import { SAFE_ID_REGEX } from '@/shared/lib/validation';

interface CollaborationListItemProps {
  collaboration: Collaboration;
}

export const CollaborationListItem = React.memo(function CollaborationListItem({
  collaboration,
}: CollaborationListItemProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const partnerName = collaboration.partner?.name ?? '—';
  const logoUrl = collaboration.partner?.logoUrl ?? null;
  const safeLogoUrl = isSafeImageUrl(logoUrl) ? logoUrl : null;
  const statusType = toStatusType(collaboration.status);
  const STATUS_LABELS: Record<CollaborationStatus, string> = {
    proposed: t('collaborations.status.proposed'),
    active: t('collaborations.status.active'),
    completed: t('collaborations.status.completed'),
    cancelled: t('collaborations.status.cancelled'),
    paused: t('collaborations.status.paused'),
    rejected: t('collaborations.status.rejected'),
  };
  const statusLabel = STATUS_LABELS[collaboration.status] ?? '';

  function handlePress() {
    if (!SAFE_ID_REGEX.test(collaboration.id)) return;
    router.push(`/campaigns/${collaboration.id}` as never);
  }

  return (
    <Pressable
      testID="item-collaboration"
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        t('dashboard.activeCollabs.collabWith', { name: partnerName })
      }
      className={cn(
        'flex-row items-center gap-3 rounded-2xl bg-white p-4 dark:bg-gray-900',
      )}
    >
      <Image
        source={safeLogoUrl ?? undefined}
        placeholder={DEFAULT_BLURHASH}
        style={{ width: 48, height: 48, borderRadius: 24 }}
        contentFit="cover"
        transition={200}
        accessibilityLabel={partnerName}
      />

      <View className="flex-1 gap-1">
        <Text
          testID="text-partner-name"
          className="text-sm font-semibold text-gray-900 dark:text-white"
          numberOfLines={1}
        >
          {partnerName}
        </Text>

        {collaboration.title ? (
          <Text
            className="text-xs text-gray-500 dark:text-gray-400"
            numberOfLines={1}
          >
            {collaboration.title}
          </Text>
        ) : null}

        <View className="flex-row flex-wrap items-center gap-1.5">
          {collaboration.type ? (
            <Badge label={collaboration.type} variant="default" />
          ) : null}
          <StatusBadge status={statusType} testID="badge-status" />
        </View>

        <Text testID="text-date" className="text-[11px] text-gray-400 dark:text-gray-500">
          {collaboration.startDate ? formatDate(collaboration.startDate) : '—'}
          {collaboration.endDate
            ? ` – ${formatDate(collaboration.endDate)}`
            : ` – ${t('collaborations.detail.noEndDate')}`}
        </Text>
      </View>

      <View className="items-end">
        <Text className="text-xs text-gray-400 dark:text-gray-500">{String(statusLabel)}</Text>
      </View>
    </Pressable>
  );
});
