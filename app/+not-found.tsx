import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';

export default function NotFoundScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
      <View className="flex-1 items-center justify-center gap-4 px-6">
        <Text className="text-6xl font-bold text-indigo-500">404</Text>
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">Page Not Found</Text>
        <Text className="text-center text-gray-500 dark:text-gray-400">
          The screen you are looking for does not exist.
        </Text>
        <Link href="/(tabs)/dashboard" className="mt-4 text-indigo-500 underline">
          Go to Dashboard
        </Link>
      </View>
    </SafeAreaView>
  );
}
