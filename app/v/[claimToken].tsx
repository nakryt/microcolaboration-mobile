import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

const TOKEN_REGEX = /^[a-zA-Z0-9_.-]{8,256}$/;

export default function VoucherClaimScreen() {
  const { claimToken } = useLocalSearchParams<{ claimToken: string }>();
  const router = useRouter();

  useEffect(() => {
    if (!claimToken || !TOKEN_REGEX.test(claimToken)) {
      router.replace('/+not-found');
    }
  }, [claimToken, router]);

  if (!claimToken || !TOKEN_REGEX.test(claimToken)) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
      <View className="flex-1 items-center justify-center">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">Voucher Claim</Text>
        <Text className="mt-2 text-gray-500 dark:text-gray-400">
          Ваучер буде застосовано автоматично
        </Text>
      </View>
    </SafeAreaView>
  );
}
