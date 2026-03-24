import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { BackButton } from '@/components/ui/BackButton';
import { tabColors } from '@/shared/constants/colors';
import { ErrorState } from '@/components/ui/ErrorState';
import { useMyBusiness } from '@/features/business/queries/useMyBusiness';
import { useCategories } from '@/features/onboarding/queries/useCategories';
import { BusinessProfileSkeleton } from '@/features/business/components/BusinessProfileSkeleton';
import { BusinessProfileHeader } from '@/features/business/components/BusinessProfileHeader';
import { BusinessInfoSection } from '@/features/business/components/BusinessInfoSection';
import { BusinessProfileForm } from '@/features/business/components/BusinessProfileForm';
import { VerificationSection } from '@/features/business/components/VerificationSection';

export default function BusinessProfileScreen() {
  const { t } = useTranslation();
  const [isEditMode, setIsEditMode] = useState(false);

  const {
    data: business,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useMyBusiness();

  const { data: categories } = useCategories();

  const category = categories?.find((c) => c.id === business?.categoryId);

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleEditPress = useCallback(() => {
    setIsEditMode(true);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setIsEditMode(false);
  }, []);

  const handleSaveSuccess = useCallback(() => {
    setIsEditMode(false);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <View className="flex-row items-center justify-between px-4 pb-2 pt-6">
        <BackButton />

        <Text className="text-xl font-bold text-gray-900 dark:text-white">
          {t('businessProfile.title')}
        </Text>

        {!isEditMode && !isLoading && !isError && business ? (
          <Pressable
            onPress={handleEditPress}
            accessibilityRole="button"
            accessibilityLabel={t('businessProfile.editButton')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="rounded-lg px-3 py-1.5 active:opacity-70"
          >
            <Text className="text-base font-semibold text-indigo-500">
              {t('businessProfile.editButton')}
            </Text>
          </Pressable>
        ) : (
          <View className="w-16" />
        )}
      </View>

      {isLoading ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <BusinessProfileSkeleton />
        </ScrollView>
      ) : isError || !business ? (
        <ErrorState
          message={t('businessProfile.loadError')}
          onRetry={handleRefresh}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          refreshControl={
            !isEditMode ? (
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={handleRefresh}
                tintColor={tabColors.active}
              />
            ) : undefined
          }
        >
          <BusinessProfileHeader
            business={business}
            category={category}
            isEditMode={isEditMode}
          />

          {isEditMode ? (
            <View className="mx-4 mb-8">
              <BusinessProfileForm
                business={business}
                onSuccess={handleSaveSuccess}
                onCancel={handleCancelEdit}
              />
            </View>
          ) : (
            <View className="mb-8 gap-4">
              <BusinessInfoSection business={business} category={category} />

              <View className="mx-4 rounded-xl bg-white px-4 py-4 dark:bg-gray-900">
                <VerificationSection isVerified={business.isVerified} />
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
