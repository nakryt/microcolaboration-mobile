import { View, Text, Pressable, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface QuickAccessButtonProps {
  icon: React.ReactNode;
  label: string;
  accessibilityLabel: string;
  testID: string;
  onPress: () => void;
}

function QuickAccessButton({ icon, label, accessibilityLabel, testID, onPress }: QuickAccessButtonProps) {
  return (
    <Pressable
      testID={testID}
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
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? iconColors.primaryDark : iconColors.primaryLight;

  return (
    <View testID="section-quick-access" className="flex-row justify-around px-4">
      <QuickAccessButton
        testID="button-quick-discover"
        icon={<Ionicons name="search-outline" size={28} color={iconColor} />}
        label={t('dashboard.quickAccess.discover')}
        accessibilityLabel={t('dashboard.quickAccess.discover')}
        onPress={() => router.push('/(tabs)/discover')}
      />
      <QuickAccessButton
        testID="button-quick-chat"
        icon={<Ionicons name="chatbubbles-outline" size={28} color={iconColor} />}
        label={t('dashboard.quickAccess.chat')}
        accessibilityLabel={t('dashboard.quickAccess.chat')}
        onPress={() => router.push('/(tabs)/chat')}
      />
      <QuickAccessButton
        testID="button-quick-campaigns"
        icon={<Ionicons name="megaphone-outline" size={28} color={iconColor} />}
        label={t('dashboard.quickAccess.campaigns')}
        accessibilityLabel={t('dashboard.quickAccess.campaigns')}
        // typed-routes: /campaigns exists at app/campaigns/index.tsx — cast needed until .expo/types is regenerated
        onPress={() => router.push('/campaigns' as never)}
      />
    </View>
  );
}
