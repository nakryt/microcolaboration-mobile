import { View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useClaimPreview } from '@/features/vouchers/queries/useClaimPreview';
import { VoucherClaimCard } from '@/features/vouchers/components/VoucherClaimCard';
import { CLAIM_TOKEN_REGEX } from '@/shared/lib/validation';
import { tabColors } from '@/shared/constants/colors';

function getErrorMessage(
  error: unknown,
  t: ReturnType<typeof useTranslation>['t'],
): string {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  if (msg.includes('expired')) return t('vouchers.claim.expired');
  if (msg.includes('already claimed') || msg.includes('already been claimed')) {
    return t('vouchers.claim.alreadyClaimed');
  }
  if (msg.includes('not found') || msg.includes('404')) return t('vouchers.claim.notFound');
  return t('vouchers.claim.error');
}

export default function VoucherClaimScreen() {
  const { claimToken } = useLocalSearchParams<{ claimToken: string }>();
  const router = useRouter();
  const { t } = useTranslation();

  const tokenStr = Array.isArray(claimToken) ? claimToken[0] : (claimToken ?? '');
  const isValidToken = CLAIM_TOKEN_REGEX.test(tokenStr);

  useEffect(() => {
    if (!isValidToken) {
      router.replace('/+not-found');
    }
  }, [isValidToken, router]);

  const { data: preview, isLoading, isError, error } = useClaimPreview(tokenStr);

  if (!isValidToken) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <View className="px-4 pb-4 pt-6">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('vouchers.claim.title')}
        </Text>
      </View>

      <View className="flex-1 px-4">
        {/* Loading */}
        {isLoading ? (
          <View className="flex-1 items-center justify-center gap-4">
            <ActivityIndicator size="large" color={tabColors.active} />
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              {t('common.loading')}
            </Text>
          </View>
        ) : isError ? (
          /* Error states */
          <View className="flex-1 items-center justify-center gap-4">
            <Text className="text-5xl" accessibilityElementsHidden>
              ⚠️
            </Text>
            <Text className="text-center text-base font-semibold text-gray-700 dark:text-gray-300">
              {getErrorMessage(error, t)}
            </Text>
          </View>
        ) : preview ? (
          /* Claim card */
          <VoucherClaimCard preview={preview} />
        ) : null}
      </View>
    </SafeAreaView>
  );
}
