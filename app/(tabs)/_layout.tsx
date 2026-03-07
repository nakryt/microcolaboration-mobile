import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Home, Compass, Users, MessageCircle, MoreHorizontal } from 'lucide-react-native';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { tabColors } from '@/shared/constants/colors';

export default function TabsLayout() {
  const colorScheme = useColorScheme();
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  const isDark = colorScheme === 'dark';
  const activeTint = tabColors.active;
  const inactiveTint = isDark ? tabColors.inactiveDark : tabColors.inactiveLight;
  const bg = isDark ? tabColors.backgroundDark : tabColors.backgroundLight;

  return (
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
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size }) => <Compass color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, size }) => <MoreHorizontal color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
