import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useQrLanding } from '@/features/qr/hooks/useQrLanding';
import { useRecordScan } from '@/features/qr/hooks/useRecordScan';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { SAFE_CODE_REGEX, isSafeExternalUrl, sanitizeInstagramHandle } from '@/shared/lib/validation';

function LandingSkeleton() {
  return (
    <View className="flex-1">
      {/* Gradient header placeholder */}
      <View className="h-56 items-center justify-center gap-4 bg-indigo-500 px-6 pt-12">
        <Skeleton className="h-24 w-24" rounded="full" />
        <Skeleton className="h-6 w-48" rounded="md" />
      </View>
      <View className="gap-4 px-4 pt-6">
        <Skeleton className="h-20 w-full" rounded="lg" />
        <Skeleton className="h-12 w-full" rounded="lg" />
        <Skeleton className="h-12 w-full" rounded="lg" />
      </View>
    </View>
  );
}

export default function PublicQrLandingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();

  const isValidCode = typeof code === 'string' && SAFE_CODE_REGEX.test(code);
  const safeCode = isValidCode ? code : '';

  const { data: landing, isLoading, isError, refetch } = useQrLanding(safeCode);
  const recordScanMutation = useRecordScan();

  const scanRecordedRef = useRef(false);

  // Record scan on mount — once only
  useEffect(() => {
    if (!isValidCode || scanRecordedRef.current) return;
    scanRecordedRef.current = true;
    recordScanMutation.mutate({ code: safeCode });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValidCode, safeCode]);

  const discountPercent =
    recordScanMutation.data?.discountPercent ?? landing?.discountPercent ?? null;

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
      <SafeAreaView
        edges={['top', 'bottom']}
        className="flex-1 items-center justify-center bg-white px-8 dark:bg-gray-950"
      >
        <Stack.Screen options={{ title: t('qr.landing.title'), headerShown: false }} />
        <Text className="text-center text-base text-gray-500 dark:text-gray-400">
          {t('qr.result.noData')}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Stack.Screen options={{ headerShown: false }} />

      {isLoading ? (
        <LandingSkeleton />
      ) : isError || !landing ? (
        <View className="flex-1">
          {/* Branded header even in error state */}
          <View className="h-16 items-center justify-center bg-indigo-500" />
          <ErrorState
            message={t('qr.result.noData')}
            onRetry={() => void refetch()}
            retryLabel={t('common.retry')}
          />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Branded gradient header */}
          <View className="items-center gap-4 bg-indigo-600 px-6 pb-8 pt-14 dark:bg-indigo-800">
            {isSafeImageUrl(landing.business.logo) ? (
              <Image
                source={{ uri: landing.business.logo }}
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  borderWidth: 3,
                  borderColor: '#FFFFFF',
                }}
                contentFit="cover"
                placeholder={DEFAULT_BLURHASH}
                accessibilityLabel={landing.business.name}
              />
            ) : (
              <View
                className="items-center justify-center bg-white/20"
                style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: '#FFFFFF' }}
              >
                <Text className="text-3xl font-bold text-white">
                  {landing.business.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}

            <Text className="text-2xl font-bold text-white">
              {landing.business.name}
            </Text>

            {landing.business.description ? (
              <Text className="text-center text-sm text-indigo-100">
                {landing.business.description}
              </Text>
            ) : null}

            {/* Powered by branding */}
            <Text className="text-xs text-indigo-200">
              {t('qr.landing.poweredBy')}
            </Text>
          </View>

          <View className="gap-4 px-4 pt-4">
            {/* Discount — prominent */}
            {discountPercent !== null ? (
              <View className="items-center rounded-2xl bg-white py-6 shadow-sm dark:bg-gray-900">
                <Text className="mb-1 text-sm font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {t('qr.landing.title')}
                </Text>
                <Text className="text-5xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {discountPercent}%
                </Text>
                <Text className="mt-1 text-base font-semibold text-gray-700 dark:text-gray-300">
                  {t('qr.landing.discount', { percent: String(discountPercent) })}
                </Text>
              </View>
            ) : null}

            {/* Referred by */}
            <View className="rounded-xl bg-white px-4 py-3 dark:bg-gray-900">
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                {t('qr.result.referredBy', { name: landing.referrerBusiness.name })}
              </Text>
            </View>

            {/* Collaboration type badge */}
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

            {/* Location */}
            <View className="rounded-xl bg-white px-4 py-3 dark:bg-gray-900">
              <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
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

            {/* CTA: Get Voucher / Visit Website */}
            {discountPercent !== null ? (
              <Pressable
                onPress={() => router.push({ pathname: '/qr-result', params: { code: safeCode } })}
                accessibilityRole="button"
                accessibilityLabel={t('qr.landing.getVoucher')}
                className="items-center rounded-2xl bg-indigo-600 py-5 active:bg-indigo-700 dark:bg-indigo-500 dark:active:bg-indigo-600"
              >
                <Text className="text-lg font-bold text-white">
                  {t('qr.landing.getVoucher')}
                </Text>
              </Pressable>
            ) : landing.business.websiteUrl ? (
              <Pressable
                onPress={() => landing.business.websiteUrl && handleOpenWebsite(landing.business.websiteUrl)}
                accessibilityRole="link"
                accessibilityLabel={t('qr.landing.visitWebsite')}
                className="items-center rounded-2xl bg-indigo-600 py-5 active:bg-indigo-700 dark:bg-indigo-500 dark:active:bg-indigo-600"
              >
                <Text className="text-lg font-bold text-white">
                  {t('qr.landing.visitWebsite')}
                </Text>
              </Pressable>
            ) : null}

            {/* Instagram */}
            {landing.business.instagramHandle ? (
              <Pressable
                onPress={() => landing.business.instagramHandle && handleOpenInstagram(landing.business.instagramHandle)}
                accessibilityRole="link"
                accessibilityLabel={`Instagram: ${landing.business.instagramHandle}`}
                className="items-center rounded-xl border border-gray-200 bg-white py-4 active:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:active:bg-gray-800"
              >
                <Text className="text-sm font-medium text-indigo-500 dark:text-indigo-400">
                  {t('qr.landing.viewOnInstagram')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
