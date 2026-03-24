import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Home, Compass, Users, MessageCircle, TrendingUp, MoreHorizontal } from 'lucide-react-native';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { tabColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useNotificationSSE } from '@/shared/hooks/useNotificationSSE';
import { usePushPrompt } from '@/features/push-prompt';

export default function TabsLayout() {
  // SSE connection for real-time notifications — active on ALL tabs, not just dashboard
  useNotificationSSE();

  // Soft-prompt for push notification consent — only runs in the authenticated (tabs) area.
  const { promptModal, miuiModal } = usePushPrompt();

  const colorScheme = useColorScheme();
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const { t } = useTranslation();

  const isDark = colorScheme === 'dark';
  const activeTint = tabColors.active;
  const inactiveTint = isDark ? tabColors.inactiveDark : tabColors.inactiveLight;
  const bg = isDark ? tabColors.backgroundDark : tabColors.backgroundLight;

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: activeTint,
          tabBarInactiveTintColor: inactiveTint,
          tabBarStyle: { backgroundColor: bg, borderTopColor: isDark ? tabColors.borderDark : tabColors.borderLight },
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: t('tabBar.dashboard'),
            tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="discover"
          options={{
            title: t('tabBar.discover'),
            tabBarIcon: ({ color, size }) => <Compass color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="matches"
          options={{
            title: t('tabBar.matches'),
            tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="chat"
          options={{
            title: t('tabBar.chat'),
            tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
            tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: t('tabBar.analytics'),
            tabBarIcon: ({ color, size }) => <TrendingUp color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="more"
          options={{
            title: t('tabBar.more'),
            tabBarIcon: ({ color, size }) => <MoreHorizontal color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="notifications"
          options={{
            href: null,
            title: '',
          }}
        />
      </Tabs>
      {promptModal}
      {miuiModal}
    </>
  );
}
