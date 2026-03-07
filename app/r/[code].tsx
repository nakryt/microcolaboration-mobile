import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

const CODE_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export default function QRLandingScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();

  useEffect(() => {
    if (!code || !CODE_REGEX.test(code)) {
      router.replace('/+not-found');
    }
  }, [code, router]);

  if (!code || !CODE_REGEX.test(code)) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
      <View className="flex-1 items-center justify-center">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">QR Code</Text>
        <Text className="mt-2 text-gray-500 dark:text-gray-400">Code: {code}</Text>
      </View>
    </SafeAreaView>
  );
}
