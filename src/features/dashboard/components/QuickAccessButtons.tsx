import { View, Text, Pressable, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { iconColors } from '@/shared/constants/colors';

interface QuickAccessButtonProps {
  icon: React.ReactNode;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
}

function QuickAccessButton({ icon, label, accessibilityLabel, onPress }: QuickAccessButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className="items-center justify-center gap-1.5 rounded-2xl bg-blue-50 px-4 py-3 dark:bg-blue-950"
      style={{ minWidth: 48, minHeight: 48 }}
    >
      {icon}
      <Text className="text-xs font-medium text-blue-700 dark:text-blue-300">{label}</Text>
    </Pressable>
  );
}

export function QuickAccessButtons() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? iconColors.primaryDark : iconColors.primaryLight;

  return (
    <View className="flex-row justify-around px-4">
      <QuickAccessButton
        icon={<Ionicons name="search-outline" size={28} color={iconColor} />}
        label="Пошук"
        accessibilityLabel="Перейти до пошуку"
        onPress={() => router.push('/(tabs)/discover')}
      />
      <QuickAccessButton
        icon={<Ionicons name="chatbubbles-outline" size={28} color={iconColor} />}
        label="Чат"
        accessibilityLabel="Перейти до чату"
        onPress={() => router.push('/(tabs)/chat')}
      />
      <QuickAccessButton
        icon={<Ionicons name="megaphone-outline" size={28} color={iconColor} />}
        label="Кампанії"
        accessibilityLabel="Перейти до кампаній"
        onPress={() => router.push('/campaigns' as never)}
      />
    </View>
  );
}
