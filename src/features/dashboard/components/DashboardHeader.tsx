import { View, Text, Pressable, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { useToast } from '@/stores/useToastStore';
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

export function DashboardHeader() {
  const { t } = useTranslation();
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? iconColors.primaryDark : iconColors.primaryLight;
  const { show: showToast } = useToast();

  return (
    <View testID="dashboard-header" className="flex-row items-center justify-between px-4 pt-2">
      <Text testID="text-app-name" className="text-2xl font-bold text-blue-600 dark:text-blue-400">{t('dashboard.header.appName')}</Text>

      <Pressable
        testID="button-notifications"
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.header.notifications')}
        className="relative items-center justify-center"
        style={{ minWidth: 48, minHeight: 48 }}
        onPress={() => showToast(t('dashboard.header.notificationsSoon'), 'info')}
      >
        <Ionicons name="notifications-outline" size={26} color={iconColor} />
        {unreadCount > 0 && (
          <View testID="badge-unread-count" className="absolute right-0 top-1 h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1">
            <Text testID="text-unread-count" className="text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : String(unreadCount)}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}
