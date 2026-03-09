import { View, Text, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useAuthStore } from '@/stores/useAuthStore';
import { LanguageSwitcher } from '@/features/settings/components/LanguageSwitcher';

export default function MoreScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      t('settings.logout'),
      t('settings.logoutConfirm'),
      [
        { text: t('settings.logoutCancel'), style: 'cancel' },
        {
          text: t('settings.logout'),
          style: 'destructive',
          onPress: () => void logout(),
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <ScrollView contentContainerClassName="pb-8">
        {/* Header */}
        <View className="px-4 pb-4 pt-6">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('settings.title')}
          </Text>
        </View>

        {/* Profile card */}
        {user && (
          <View className="mx-4 mb-6 rounded-xl bg-white p-4 dark:bg-gray-900">
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-full bg-blue-500">
                <Text className="text-lg font-bold text-white">
                  {(user.name ?? user.email).charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900 dark:text-white">
                  {user.name ?? user.email}
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">{user.email}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Language section */}
        <View className="mx-4 mb-6">
          <Text className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t('settings.language')}
          </Text>
          <LanguageSwitcher />
        </View>

        {/* Account section */}
        <View className="mx-4">
          <Text className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t('settings.account')}
          </Text>
          <View className="overflow-hidden rounded-xl">
            {/* Analytics */}
            <Pressable
              onPress={() => router.push('/analytics')}
              accessibilityRole="button"
              accessibilityLabel={t('analytics.title')}
              className="flex-row items-center gap-3 border-b border-gray-100 bg-white px-4 py-4 active:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:active:bg-gray-800"
            >
              <Text className="text-base font-medium text-gray-900 dark:text-white">
                {t('analytics.title')}
              </Text>
            </Pressable>

            {/* Vouchers */}
            <Pressable
              onPress={() => router.push('/vouchers')}
              accessibilityRole="button"
              accessibilityLabel={t('vouchers.title')}
              className="flex-row items-center gap-3 border-b border-gray-100 bg-white px-4 py-4 active:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:active:bg-gray-800"
            >
              <Text className="text-base font-medium text-gray-900 dark:text-white">
                {t('vouchers.title')}
              </Text>
            </Pressable>

            {/* Scan QR Code */}
            <Pressable
              onPress={() => router.push('/qr-scanner')}
              accessibilityRole="button"
              accessibilityLabel={t('qr.scanner.title')}
              className="flex-row items-center gap-3 border-b border-gray-100 bg-white px-4 py-4 active:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:active:bg-gray-800"
            >
              <Text className="text-base font-medium text-gray-900 dark:text-white">
                {t('qr.scanner.title')}
              </Text>
            </Pressable>

            {/* Logout */}
            <Pressable
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel={t('settings.logout')}
              className="flex-row items-center gap-3 bg-white px-4 py-4 active:bg-gray-50 dark:bg-gray-900 dark:active:bg-gray-800"
            >
              <Text className="text-base font-medium text-red-500">{t('settings.logout')}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
