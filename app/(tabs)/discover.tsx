import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DiscoverScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
      <View className="flex-1 items-center justify-center">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">Discover</Text>
        <Text className="mt-2 text-gray-500 dark:text-gray-400">Coming soon</Text>
      </View>
    </SafeAreaView>
  );
}
