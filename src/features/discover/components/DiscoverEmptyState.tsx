import { Pressable, Text, View } from 'react-native';

interface DiscoverEmptyStateProps {
  onRefresh: () => void;
}

export function DiscoverEmptyState({ onRefresh }: DiscoverEmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-4 px-8">
      <Text className="text-6xl">🔍</Text>
      <Text className="text-center text-xl font-semibold text-gray-800 dark:text-gray-200">
        Немає нових кандидатів
      </Text>
      <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
        Спробуйте ще раз пізніше
      </Text>
      <Pressable
        onPress={onRefresh}
        accessibilityRole="button"
        accessibilityLabel="Оновити список кандидатів"
        className="mt-2 rounded-xl bg-blue-500 px-8 py-3"
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <Text className="text-base font-semibold text-white">Оновити</Text>
      </Pressable>
    </View>
  );
}
