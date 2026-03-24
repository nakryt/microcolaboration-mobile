import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { BackButton } from '@/components/ui/BackButton';

interface StepCardProps {
  number: number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
}

function StepCard({ number, icon, title, description }: StepCardProps) {
  return (
    <View className="mb-4 rounded-2xl bg-white p-5 dark:bg-gray-900">
      <View className="mb-4 flex-row items-center gap-4">
        <View className="h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/40">
          <Text className="text-base font-bold text-indigo-600 dark:text-indigo-400">
            {number}
          </Text>
        </View>
        <View className="h-10 w-10 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/20">
          <Ionicons name={icon} size={20} color="#6366f1" />
        </View>
      </View>
      <Text className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
        {title}
      </Text>
      <Text className="text-sm leading-6 text-gray-500 dark:text-gray-400">
        {description}
      </Text>
    </View>
  );
}

export default function HowItWorksScreen() {
  const { t } = useTranslation();

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Stack.Screen options={{ headerShown: false }} />

      <View className="flex-row items-center justify-between px-4 pb-2 pt-6">
        <BackButton />
        <Text className="text-xl font-bold text-gray-900 dark:text-white">
          {t('howItWorks.label')}
        </Text>
        <View className="w-12" />
      </View>

      <ScrollView
        contentContainerClassName="px-4 py-6"
        showsVerticalScrollIndicator={false}
      >
        <StepCard
          number={1}
          icon="storefront-outline"
          title={t('howItWorks.step1Title')}
          description={t('howItWorks.step1Description')}
        />
        <StepCard
          number={2}
          icon="heart-outline"
          title={t('howItWorks.step2Title')}
          description={t('howItWorks.step2Description')}
        />
        <StepCard
          number={3}
          icon="rocket-outline"
          title={t('howItWorks.step3Title')}
          description={t('howItWorks.step3Description')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
