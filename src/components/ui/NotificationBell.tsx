import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { iconColors } from '@/shared/constants/colors';

export function NotificationBell() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const iconColor = colorScheme === 'dark' ? iconColors.primaryDark : iconColors.primaryLight;

  return (
    <Pressable
      onPress={() => router.push('/(tabs)/notifications')}
      accessibilityRole="button"
      accessibilityLabel={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      className="relative p-2"
    >
      <Ionicons name="notifications-outline" size={24} color={iconColor} />
      {unreadCount > 0 && (
        <View className="absolute right-1 top-1 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1">
          <Text className="text-[10px] font-bold leading-[16px] text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
