import type { ReactNode } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface SettingsLayoutProps {
  title: string;
  children: ReactNode;
}

export function SettingsLayout({ title, children }: SettingsLayoutProps) {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <ScrollView
        contentContainerClassName="pb-8"
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row items-center gap-3 px-4 pb-4 pt-6">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            className="h-12 w-12 items-center justify-center rounded-full active:bg-gray-100 dark:active:bg-gray-800"
          >
            <Text className="text-2xl text-gray-900 dark:text-white">‹</Text>
          </Pressable>
          <Text
            className="text-xl font-bold text-gray-900 dark:text-white"
            accessibilityRole="header"
          >
            {title}
          </Text>
        </View>

        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
