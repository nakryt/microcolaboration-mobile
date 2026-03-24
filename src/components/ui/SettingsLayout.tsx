import type { ReactNode } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from './BackButton';

interface SettingsLayoutProps {
  title: string;
  children: ReactNode;
}

export function SettingsLayout({ title, children }: SettingsLayoutProps) {
  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <ScrollView
        contentContainerClassName="pb-8"
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-row items-center justify-between px-4 pb-2 pt-6">
          <BackButton />
          <Text
            className="text-xl font-bold text-gray-900 dark:text-white"
            accessibilityRole="header"
          >
            {title}
          </Text>
          <View className="w-12" />
        </View>

        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
