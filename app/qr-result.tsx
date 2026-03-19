import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useAuthStore } from '@/stores/useAuthStore';
import { useQrLanding } from '@/features/qr/hooks/useQrLanding';
import { useRecordScan } from '@/features/qr/hooks/useRecordScan';
import { useMarkConversion } from '@/features/qr/hooks/useMarkConversion';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { SAFE_CODE_REGEX, isSafeExternalUrl, sanitizeInstagramHandle } from '@/shared/lib/validation';

function ResultSkeleton() {
  return (
    <View className="gap-4 px-4 pt-6">
      <View className="items-center gap-3">
        <Skeleton className="h-20 w-20" rounded="full" />
        <Skeleton className="h-6 w-48" rounded="md" />
        <Skeleton className="h-4 w-32" rounded="md" />
      </View>
      <Skeleton className="h-16 w-full" rounded="lg" />
      <Skeleton className="h-12 w-full" rounded="lg" />
    </View>
  );
}

export default function QrResultScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const isValidCode = typeof code === 'string' && SAFE_CODE_REGEX.test(code);
  const safeCode = isValidCode ? code : '';

  const { data: landing, isLoading, isError, refetch } = useQrLanding(safeCode);

  const recordScanMutation = useRecordScan();
  const markConversionMutation = useMarkConversion();

  const scanRecordedRef = useRef(false);

  // Record scan on mount — once only
  useEffect(() => {
    if (!isValidCode || scanRecordedRef.current) return;
    scanRecordedRef.current = true;
    recordScanMutation.mutate({ code: safeCode });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValidCode, safeCode]);

  const visitId = recordScanMutation.data?.visitId ?? null;
  const discountPercent =
    recordScanMutation.data?.discountPercent ?? landing?.discountPercent ?? null;

  const isConverted = markConversionMutation.isSuccess;
  const isConverting = markConversionMutation.isPending;

  function handleMarkConversion() {
    if (!visitId) return;
    markConversionMutation.mutate({ visitId });
  }

  function handleScanAnother() {
    router.replace('/qr-scanner');
  }

  function handleOpenInstagram(handle: string) {
    const cleaned = sanitizeInstagramHandle(handle);
    if (!cleaned) return;
    void Linking.openURL(`https://instagram.com/${encodeURIComponent(cleaned)}`);
  }

  function handleOpenWebsite(url: string) {
    if (!isSafeExternalUrl(url)) return;
    void Linking.openURL(url);
  }

  if (!isValidCode) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 items-center justify-center bg-white px-8 dark:bg-gray-950">
        <Stack.Screen options={{ title: t('qr.result.title'), headerShown: true }} />
        <Text className="text-center text-base text-gray-500 dark:text-gray-400">
          {t('qr.result.noData')}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Stack.Screen options={{ title: t('qr.result.title'), headerShown: true }} />

      {isLoading ? (
        <ResultSkeleton />
      ) : isError || !landing ? (
        <ErrorState
          message={t('qr.result.noData')}
          onRetry={() => void refetch()}
          retryLabel={t('common.retry')}
        />
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Business header */}
          <View className="items-center gap-3 bg-white px-5 pb-6 pt-5 dark:bg-gray-900">
            {isSafeImageUrl(landing.business.logo) ? (
              <Image
                source={{ uri: landing.business.logo }}
                style={{ width: 80, height: 80, borderRadius: 40 }}
                contentFit="cover"
                placeholder={DEFAULT_BLURHASH}
                accessibilityLabel={landing.business.name}
              />
            ) : (
              <View className="h-20 w-20 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900">
                <Text className="text-2xl font-bold text-indigo-600 dark:text-indigo-300">
                  {landing.business.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}

            <Text className="text-xl font-bold text-gray-900 dark:text-white">
              {landing.business.name}
            </Text>

            {landing.business.description ? (
              <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
                {landing.business.description}
              </Text>
            ) : null}

            {/* Scan recorded badge */}
            {recordScanMutation.isSuccess ? (
              <View className="rounded-full bg-green-100 px-4 py-1 dark:bg-green-900">
                <Text className="text-xs font-medium text-green-700 dark:text-green-300">
                  {t('qr.result.scanRecorded')}
                </Text>
              </View>
            ) : null}
          </View>

          <View className="gap-4 px-4 pt-4">
            {/* Discount highlight */}
            {discountPercent !== null ? (
              <View className="items-center rounded-2xl bg-indigo-500 py-5">
                <Text className="text-4xl font-extrabold text-white">
                  {t('qr.result.discount', { percent: String(discountPercent) })}
                </Text>
              </View>
            ) : null}

            {/* Referrer info */}
            <View className="rounded-xl bg-white px-4 py-3 dark:bg-gray-900">
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                {t('qr.result.referredBy', { name: landing.referrerBusiness.name })}
              </Text>
            </View>

            {/* Collaboration type */}
            {landing.collaborationType ? (
              <View className="rounded-xl bg-white px-4 py-3 dark:bg-gray-900">
                <View className="flex-row items-center gap-2">
                  <View className="rounded-full bg-indigo-100 px-3 py-1 dark:bg-indigo-900">
                    <Text className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                      {t(`collaborationTypes.${landing.collaborationType}`, { defaultValue: landing.collaborationType })}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}

            {/* Location info */}
            <View className="rounded-xl bg-white px-4 py-3 dark:bg-gray-900">
              <Text className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {landing.business.city}
              </Text>
              <Text className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                {landing.business.address}
              </Text>
              {landing.business.phone ? (
                <Text className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {landing.business.phone}
                </Text>
              ) : null}
            </View>

            {/* Contact links */}
            {(landing.business.instagramHandle || landing.business.websiteUrl) ? (
              <View className="gap-2 rounded-xl bg-white px-4 py-3 dark:bg-gray-900">
                {landing.business.instagramHandle ? (
                  <Pressable
                    onPress={() => landing.business.instagramHandle && handleOpenInstagram(landing.business.instagramHandle)}
                    accessibilityRole="link"
                    accessibilityLabel={`Instagram: ${landing.business.instagramHandle}`}
                    className="min-h-[48px] justify-center active:opacity-70"
                  >
                    <Text className="text-sm text-indigo-500 dark:text-indigo-400">
                      Instagram: {landing.business.instagramHandle}
                    </Text>
                  </Pressable>
                ) : null}
                {landing.business.websiteUrl ? (
                  <Pressable
                    onPress={() => landing.business.websiteUrl && handleOpenWebsite(landing.business.websiteUrl)}
                    accessibilityRole="link"
                    accessibilityLabel={landing.business.websiteUrl}
                    className="min-h-[48px] justify-center active:opacity-70"
                  >
                    <Text className="text-sm text-indigo-500 dark:text-indigo-400" numberOfLines={1}>
                      {landing.business.websiteUrl}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            {/* Mark Conversion — only for authenticated users with a visitId */}
            {isAuthenticated && visitId ? (
              <View>
                {isConverted ? (
                  <View className="items-center rounded-xl bg-green-50 py-4 dark:bg-green-950">
                    <Text className="font-semibold text-green-700 dark:text-green-300">
                      {t('qr.result.converted')}
                    </Text>
                  </View>
                ) : (
                  <Button
                    onPress={handleMarkConversion}
                    variant="primary"
                    accessibilityLabel={t('qr.result.convertButton')}
                    disabled={isConverting}
                  >
                    {isConverting ? t('qr.result.converting') : t('qr.result.convertButton')}
                  </Button>
                )}
              </View>
            ) : null}

            {/* Scan another */}
            <Button
              onPress={handleScanAnother}
              variant="outline"
              accessibilityLabel={t('qr.result.scanAnother')}
            >
              {t('qr.result.scanAnother')}
            </Button>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
