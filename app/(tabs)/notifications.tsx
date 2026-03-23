import { memo, useCallback, useEffect } from 'react';
import { View, Text, Pressable, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { BackButton } from '@/components/ui/BackButton';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { notificationsApi } from '@/shared/api/notifications';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { iconColors } from '@/shared/constants/colors';
import { formatNotificationTime } from '@/shared/utils/formatNotificationTime';
import type { AppNotification } from '@/stores/useNotificationStore';

/** Strict alphanumeric+hyphen check for entityId before constructing routes. */
const ENTITY_ID_REGEX = /^[0-9a-zA-Z_-]{1,64}$/;

function getNotificationIcon(type: string): keyof typeof Ionicons.glyphMap {
  switch (type) {
    case 'new_match':
    case 'match':
      return 'heart-outline';
    case 'new_message':
    case 'chat':
      return 'chatbubble-outline';
    case 'new_collaboration':
    case 'collaboration_status_changed':
    case 'collaboration':
      return 'briefcase-outline';
    default: return 'notifications-outline';
  }
}

interface NotificationRowProps {
  notification: AppNotification;
  onPress: (notification: AppNotification) => void;
  t: ReturnType<typeof useTranslation>['t'];
  iconColor: string;
}

const NotificationRow = memo(function NotificationRow({ notification, onPress, t, iconColor }: NotificationRowProps) {
  return (
    <Pressable
      onPress={() => onPress(notification)}
      accessibilityRole="button"
      accessibilityLabel={notification.title}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      className={`min-h-[64px] flex-row items-center gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-800 ${
        notification.isRead ? 'bg-gray-50 dark:bg-gray-900' : 'bg-white dark:bg-gray-950'
      }`}
    >
      {!notification.isRead && (
        <View className="absolute bottom-0 left-0 top-0 w-1 rounded-l-sm bg-blue-500" />
      )}
      <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/30">
        <Ionicons
          name={getNotificationIcon(notification.type)}
          size={20}
          color={iconColor}
        />
      </View>
      <View className="flex-1">
        <Text
          className={`text-sm leading-5 ${
            notification.isRead
              ? 'font-normal text-gray-700 dark:text-gray-300'
              : 'font-semibold text-gray-900 dark:text-white'
          }`}
          numberOfLines={2}
        >
          {notification.title}
        </Text>
        <Text className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
          {formatNotificationTime(notification.createdAt, t)}
        </Text>
      </View>
    </Pressable>
  );
});

interface EmptyStateProps {
  t: ReturnType<typeof useTranslation>['t'];
  emptyIconColor: string;
}

function EmptyState({ t, emptyIconColor }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 px-8">
      <Ionicons name="notifications-outline" size={48} color={emptyIconColor} />
      <Text className="text-center text-base font-medium text-gray-500 dark:text-gray-400">
        {t('notifications.empty')}
      </Text>
      <Text className="text-center text-sm text-gray-400 dark:text-gray-500">
        {t('notifications.emptySubtitle')}
      </Text>
    </View>
  );
}

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? iconColors.primaryDark : iconColors.primaryLight;
  const emptyIconColor = iconColors.muted;

  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);

  // Hydrate the store from the API on mount
  useEffect(() => {
    void notificationsApi.list().then((res) => {
      setNotifications(res.notifications);
    }).catch(() => {
      // Silent fail — SSE will populate as events arrive
    });
  }, [setNotifications]);

  const handleMarkAllRead = useCallback(async () => {
    const ids = notifications.filter((n) => !n.isRead).map((n) => n.id);
    if (ids.length === 0) return;
    try {
      await notificationsApi.markAllRead(ids);
      markAsRead(ids);
    } catch {
      Alert.alert(t('notifications.loadError'));
    }
  }, [notifications, markAsRead, t]);

  const handleNotificationPress = useCallback(async (notification: AppNotification) => {
    // Mark read (fire-and-forget; navigate regardless of result)
    if (!notification.isRead) {
      try {
        await notificationsApi.markRead(notification.id);
        markAsRead([notification.id]);
      } catch {
        // Tolerate failure — UI state still updated optimistically below
      }
    }

    // Validate entityId before constructing a route to prevent open redirect
    const rawEntityId = notification.metadata?.entityId;
    const entityId =
      typeof rawEntityId === 'string' && ENTITY_ID_REGEX.test(rawEntityId)
        ? rawEntityId
        : undefined;

    switch (notification.type) {
      case 'new_match':
      case 'match': {
        // Prefer navigating directly to the chat room if chatRoomId is present
        const rawRoomId = notification.metadata?.chatRoomId;
        const roomId =
          typeof rawRoomId === 'string' && ENTITY_ID_REGEX.test(rawRoomId) ? rawRoomId : undefined;
        if (roomId) {
          router.push(`/chat/${roomId}` as never);
        } else {
          router.push('/(tabs)/matches' as never);
        }
        break;
      }
      case 'new_message':
      case 'chat':
        if (entityId) router.push(`/chat/${entityId}` as never);
        break;
      case 'new_collaboration':
      case 'collaboration_status_changed':
      case 'collaboration':
        if (entityId) router.push(`/collaborations/${entityId}` as never);
        break;
      default:
        break;
    }
  }, [router, markAsRead]);

  const renderItem = useCallback(({ item }: { item: AppNotification }) => (
    <NotificationRow
      notification={item}
      onPress={(n) => void handleNotificationPress(n)}
      t={t}
      iconColor={iconColor}
    />
  ), [handleNotificationPress, t, iconColor]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
      {/* Header */}
      <View className="flex-row items-center justify-between px-2 py-1">
        <BackButton />
        <Text className="text-lg font-semibold text-gray-900 dark:text-white" accessibilityRole="header">
          {t('notifications.title')}
        </Text>
        {unreadCount > 0 ? (
          <Pressable
            onPress={() => void handleMarkAllRead()}
            accessibilityRole="button"
            accessibilityLabel={t('notifications.markAllRead')}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            className="px-3 py-2"
          >
            <Text className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {t('notifications.markAllRead')}
            </Text>
          </Pressable>
        ) : (
          <View className="w-20" />
        )}
      </View>

      {/* List */}
      <FlashList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<EmptyState t={t} emptyIconColor={emptyIconColor} />}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </SafeAreaView>
  );
}
