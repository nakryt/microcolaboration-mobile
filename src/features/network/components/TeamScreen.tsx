import { useRef, useCallback } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';
import type { ListRenderItemInfo } from '@shopify/flash-list';
import type BottomSheet from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useOrganization, useRemoveMember } from '../queries/useOrganization';
import type { OrganizationMember } from '@/api/organizations';
import { InviteMemberSheet } from './InviteMemberSheet';

const ROLE_COLORS: Record<string, string> = {
  owner: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  member: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

interface MemberRowProps {
  item: OrganizationMember;
  orgId: string;
  onRemove: (memberId: string, name: string) => void;
}

function MemberRow({ item, onRemove }: MemberRowProps): React.JSX.Element {
  const { t } = useTranslation();
  const displayName = item.userName ?? item.userEmail ?? '—';

  // Lookup table — avoids unsafe dynamic key construction with typed i18n
  const roleLabels: Record<string, string> = {
    owner: t('network.team.roleOwner'),
    admin: t('network.team.roleAdmin'),
    member: t('network.team.roleMember'),
  };
  const roleLabel = roleLabels[item.role] ?? item.role;

  return (
    <View className="flex-row items-center border-b border-gray-100 px-4 py-4 dark:border-gray-800">
      {/* Avatar */}
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
        <Text className="text-base font-bold text-purple-600 dark:text-purple-400">
          {displayName.charAt(0).toUpperCase()}
        </Text>
      </View>

      {/* Info */}
      <View className="flex-1">
        <Text className="text-sm font-semibold text-gray-900 dark:text-white" numberOfLines={1}>
          {displayName}
        </Text>
        {item.userEmail && item.userName && (
          <Text className="text-xs text-gray-500 dark:text-gray-400" numberOfLines={1}>
            {item.userEmail}
          </Text>
        )}
      </View>

      {/* Role badge */}
      <View className={`mr-3 rounded-full px-2.5 py-1 ${ROLE_COLORS[item.role] ?? ROLE_COLORS.member}`}>
        <Text className="text-xs font-medium">{roleLabel}</Text>
      </View>

      {/* Remove action — only for non-owners */}
      {item.role !== 'owner' && (
        <Pressable
          onPress={() => onRemove(item.id, displayName)}
          accessibilityRole="button"
          accessibilityLabel={`${t('network.team.removeMember')} ${displayName}`}
          className="p-1 active:opacity-60"
        >
          <Ionicons name="person-remove-outline" size={18} color="#ef4444" />
        </Pressable>
      )}
    </View>
  );
}

export function TeamScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { data: org, isLoading, isError, refetch } = useOrganization();
  const { mutate: removeMember } = useRemoveMember(org?.id ?? '');
  const sheetRef = useRef<BottomSheet>(null);

  const handleRemove = useCallback(
    (memberId: string, name: string) => {
      Alert.alert(
        t('network.team.removeMember'),
        t('network.team.removeConfirm', { name }),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('common.delete'),
            style: 'destructive',
            onPress: () => removeMember(memberId),
          },
        ],
      );
    },
    [t, removeMember],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OrganizationMember>) => (
      <MemberRow item={item} orgId={org?.id ?? ''} onRemove={handleRemove} />
    ),
    [org?.id, handleRemove],
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !org) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
        <Text className="mb-4 text-center text-base text-gray-500 dark:text-gray-400">
          {t('common.loadError')}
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

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Animated.View entering={FadeInDown.duration(300).springify()} className="flex-1">
        <FlashList
          data={org.members}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListHeaderComponent={
            <View className="mx-4 mb-4 mt-4">
              <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {t('network.team.members')}
              </Text>
              <View className="overflow-hidden rounded-xl bg-white dark:bg-gray-900">
                {org.members.length === 0 && (
                  <View className="items-center py-8">
                    <Text className="text-sm text-gray-500 dark:text-gray-400">
                      {t('network.team.empty')}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          }
          ListFooterComponent={
            <View className="mx-4 mt-4">
              <Pressable
                onPress={() => sheetRef.current?.expand()}
                accessibilityRole="button"
                accessibilityLabel={t('network.team.inviteMember')}
                className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700"
              >
                <Text className="text-base font-semibold text-white">
                  {t('network.team.inviteMember')}
                </Text>
              </Pressable>
            </View>
          }
        />
      </Animated.View>

      <InviteMemberSheet
        ref={sheetRef}
        orgId={org.id}
        onSuccess={() => sheetRef.current?.close()}
      />
    </View>
  );
}
