import React from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { Badge } from '@/components/ui/Badge';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { LogoUploader } from './LogoUploader';
// CR-B23: merged two import lines from same module into one
import type { Business, Category } from '@/shared/types/business';

interface BusinessProfileHeaderProps {
  business: Business;
  category: Category | undefined;
  isEditMode: boolean;
}

export function BusinessProfileHeader({
  business,
  category,
  isEditMode,
}: BusinessProfileHeaderProps) {
  const { t } = useTranslation();

  const safeLogoUrl = isSafeImageUrl(business.logo) ? business.logo : null;

  return (
    <View testID="header-business-profile" className="items-center gap-3 px-4 py-6">
      {isEditMode ? (
        <LogoUploader
          currentLogoUrl={business.logo}
          businessName={business.name}
        />
      ) : (
        <View className="h-24 w-24 overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900">
          {safeLogoUrl ? (
            <Image
              testID="image-business-logo"
              source={{ uri: safeLogoUrl }}
              style={{ width: 96, height: 96 }}
              contentFit="cover"
              placeholder={DEFAULT_BLURHASH}
              accessibilityLabel={business.name}
            />
          ) : (
            // CR-B12: add accessibility role and label to the initials fallback View
            <View
              className="h-24 w-24 items-center justify-center"
              accessibilityRole="image"
              accessibilityLabel={business.name}
            >
              <Text className="text-3xl font-bold text-indigo-600 dark:text-indigo-300">
                {business.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      )}

      <Text testID="text-business-name" className="text-center text-2xl font-bold text-gray-900 dark:text-white">
        {business.name}
      </Text>

      {category && (
        <Text className="text-base text-gray-500 dark:text-gray-400">{category.name}</Text>
      )}

      {business.isVerified && (
        <Badge variant="success" label={t('businessProfile.verified')} />
      )}
    </View>
  );
}
