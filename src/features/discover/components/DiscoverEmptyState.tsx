import { Pressable, Text, View } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface DiscoverEmptyStateProps {
  onRefresh: () => void;
}

export function DiscoverEmptyState({ onRefresh }: DiscoverEmptyStateProps) {
  const { t } = useTranslation();

  return (
    <View testID="empty-state-discover" className="flex-1 items-center justify-center gap-4 px-8">
      <Text className="text-6xl">🔍</Text>
      <Text testID="text-empty-title" className="text-center text-xl font-semibold text-gray-800 dark:text-gray-200">
        {t('discover.empty.title')}
      </Text>
      <Pressable
        onPress={onRefresh}
        accessibilityRole="button"
        accessibilityLabel={t('discover.empty.refresh')}
        className="mt-2 rounded-xl bg-blue-500 px-8 py-3"
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        testID="button-retry"
      >
        <Text className="text-base font-semibold text-white">{t('discover.empty.refresh')}</Text>
      </Pressable>
    </View>
  );
}
