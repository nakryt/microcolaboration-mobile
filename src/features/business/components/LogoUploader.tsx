import React from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { usePickAndUploadLogo } from '../queries/useUploadLogo';

interface LogoUploaderProps {
  currentLogoUrl: string | null;
  businessName: string | null;
}

export function LogoUploader({ currentLogoUrl, businessName }: LogoUploaderProps) {
  const { t } = useTranslation();
  // CR-B16: also destructure isError and error so we can show error state
  const { pickAndUpload, isUploading, isError } = usePickAndUploadLogo();

  const safeUrl = isSafeImageUrl(currentLogoUrl) ? currentLogoUrl : null;

  const handlePress = () => {
    if (isUploading) return;
    void pickAndUpload();
  };

  return (
    <View testID="uploader-logo" className="items-center gap-3">
      {/* CR-B20: combined the two separate Pressables (avatar + text label) into one
          touchable so there is a single tap target and a single accessibility entry */}
      <Pressable
        testID="button-upload-logo"
        onPress={handlePress}
        disabled={isUploading}
        accessibilityRole="button"
        accessibilityLabel={t('businessProfile.logoChange')}
        accessibilityState={{ busy: isUploading }}
        className="items-center gap-3 active:opacity-70"
      >
        <View className="relative">
          <View className="h-24 w-24 overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900">
            {safeUrl ? (
              <Image
                key={safeUrl}
                source={{ uri: safeUrl }}
                style={{ width: 96, height: 96 }}
                contentFit="cover"
                placeholder={DEFAULT_BLURHASH}
                accessibilityLabel={businessName ?? 'Business logo'}
              />
            ) : (
              <View className="h-24 w-24 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900">
                <Text className="text-3xl font-bold text-indigo-600 dark:text-indigo-300">
                  {(businessName ?? '?').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          {/* Upload overlay badge */}
          <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full bg-indigo-500">
            {isUploading ? (
              <ActivityIndicator testID="loading-upload" color="white" size="small" />
            ) : (
              <Text className="text-xs font-bold text-white">+</Text>
            )}
          </View>
        </View>

        <Text className="text-sm font-medium text-indigo-500">
          {isUploading
            ? t('businessProfile.logoUploading')
            : t('businessProfile.logoChange')}
        </Text>
      </Pressable>

      {/* CR-B16: display error state when upload fails */}
      {isError && (
        <Text className="text-xs text-red-500">{t('businessProfile.saveError')}</Text>
      )}
    </View>
  );
}
