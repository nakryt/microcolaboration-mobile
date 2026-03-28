import { View, Text, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSubscriptionStore } from '@/stores/useSubscriptionStore';
import { LanguageSwitcher } from '@/features/settings/components/LanguageSwitcher';

// CR-B25: extracted repeated Pressable menu item pattern into a MenuRow component
interface MenuRowProps {
  onPress: () => void;
  accessibilityLabel: string;
  label: string;
  labelClassName?: string;
  className?: string;
}

function MenuRow({
  onPress,
  accessibilityLabel,
  label,
  labelClassName = 'text-base font-medium text-gray-900 dark:text-white',
  className = 'min-h-[48px] flex-row items-center gap-3 border-b border-gray-100 bg-white px-4 py-4 active:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:active:bg-gray-800',
}: MenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={className}
    >
      <Text className={labelClassName}>{label}</Text>
    </Pressable>
  );
}

export default function MoreScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const planTier = useSubscriptionStore((s) => s.planTier);
  const isNetworkPlan = planTier === 'network';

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
          <Text className="text-2xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">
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

        {/* Account section */}
        <View className="mx-4">
          <Text className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t('settings.account')}
          </Text>
          <View className="overflow-hidden rounded-xl">
            <MenuRow
              onPress={() => router.push('/business')}
              accessibilityLabel={t('businessProfile.title')}
              label={t('businessProfile.title')}
            />
            <MenuRow
              onPress={() => router.push('/analytics')}
              accessibilityLabel={t('analytics.title')}
              label={t('analytics.title')}
            />
            <MenuRow
              onPress={() => router.push('/vouchers')}
              accessibilityLabel={t('vouchers.title')}
              label={t('vouchers.title')}
            />
            <MenuRow
              onPress={() => router.push('/qr-scanner')}
              accessibilityLabel={t('qr.scanner.title')}
              label={t('qr.scanner.title')}
            />
            <MenuRow
              onPress={() => router.push('/how-it-works')}
              accessibilityLabel={t('howItWorks.label')}
              label={t('howItWorks.label')}
            />
            <MenuRow
              onPress={() => router.push('/settings/profile')}
              accessibilityLabel={t('settings.editProfile')}
              label={t('settings.editProfile')}
            />
            <MenuRow
              onPress={handleLogout}
              accessibilityLabel={t('settings.logout')}
              label={t('settings.logout')}
              labelClassName="text-base font-medium text-red-500"
              className="min-h-[48px] flex-row items-center gap-3 bg-white px-4 py-4 active:bg-gray-50 dark:bg-gray-900 dark:active:bg-gray-800"
            />
          </View>
        </View>

        {/* Network section — visible only on network plan */}
        {isNetworkPlan && (
          <View className="mx-4 mt-6">
            <Text className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {t('network.analytics.title')}
            </Text>
            <View className="overflow-hidden rounded-xl">
              {/*
               * CR-NT13: `as Href` casts are intentional — Expo Router's typed routes does not
               * auto-discover routes under `app/settings/` when the settings directory is a
               * group-less flat layout. The routes exist at runtime; the cast is safe here.
               */}
              <MenuRow
                onPress={() => router.push('/settings/team' as Href)}
                accessibilityLabel={t('network.team.title')}
                label={t('network.team.title')}
              />
              <MenuRow
                onPress={() => router.push('/settings/branding' as Href)}
                accessibilityLabel={t('network.branding.title')}
                label={t('network.branding.title')}
              />
              <MenuRow
                onPress={() => router.push('/settings/api' as Href)}
                accessibilityLabel={t('network.api.title')}
                label={t('network.api.title')}
              />
              <MenuRow
                onPress={() => router.push('/settings/audit-log' as Href)}
                accessibilityLabel={t('network.auditLog.title')}
                label={t('network.auditLog.title')}
              />
              <MenuRow
                onPress={() => router.push('/settings/network-analytics' as Href)}
                accessibilityLabel={t('network.analytics.title')}
                label={t('network.analytics.title')}
                className="min-h-[48px] flex-row items-center gap-3 bg-white px-4 py-4 active:bg-gray-50 dark:bg-gray-900 dark:active:bg-gray-800"
              />
            </View>
          </View>
        )}

        {/* Language section */}
        <View className="mx-4 mt-6">
          <Text className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t('settings.language')}
          </Text>
          <LanguageSwitcher />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
