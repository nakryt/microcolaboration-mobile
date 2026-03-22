import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, InteractionManager } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { placeholderColor, iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useToast } from '@/stores/useToastStore';
import { useSearchPlaces, useVerifyBusiness } from '../queries/useVerifyBusiness';
import type { GooglePlace } from '@/features/onboarding/services/onboarding.service';

interface VerificationSectionProps {
  isVerified: boolean;
}

export function VerificationSection({ isVerified }: VerificationSectionProps) {
  const { t } = useTranslation();
  const { show: showToast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<GooglePlace | null>(null);
  const [isJustVerified, setIsJustVerified] = useState(false);

  // CR-B24: use a ref + InteractionManager to focus after layout settles
  const searchInputRef = useRef<TextInput>(null);

  const debouncedQuery = useDebounce(searchText, 300);

  const { data: places, isFetching: isSearching } = useSearchPlaces({
    query: debouncedQuery,
    enabled: isExpanded && !selectedPlace,
  });

  const verifyMutation = useVerifyBusiness();

  const handleExpand = useCallback(() => {
    setIsExpanded(true);
    setSearchText('');
    setSelectedPlace(null);
  }, []);

  // CR-B24: focus the search input after interactions settle instead of autoFocus
  useEffect(() => {
    if (!isExpanded) return;
    const task = InteractionManager.runAfterInteractions(() => {
      searchInputRef.current?.focus();
    });
    return () => task.cancel();
  }, [isExpanded]);

  const handleSelectPlace = useCallback((place: GooglePlace) => {
    setSelectedPlace(place);
    setSearchText(place.name);
  }, []);

  // CR-B02: verifyMutation excluded from deps — .mutate is stable via closure
  const handleVerify = useCallback(() => {
    if (!selectedPlace) return;
    verifyMutation.mutate(selectedPlace.placeId, {
      onSuccess: () => {
        setIsJustVerified(true);
        setIsExpanded(false);
        // CR-B09: show success toast after verification
        showToast(t('businessProfile.verifySuccess'), 'success');
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPlace, showToast, t]);

  const handleBack = useCallback(() => {
    setSelectedPlace(null);
    setSearchText('');
  }, []);

  const showVerifiedBadge = isVerified || isJustVerified;

  return (
    <View testID="section-business-verification" className="gap-3">
      <Text className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {t('businessProfile.verificationSection')}
      </Text>

      {showVerifiedBadge ? (
        <View className="flex-row items-center gap-2">
          <Badge variant="success" label={t('businessProfile.verified')} />
          <Text testID="text-verification-status" className="text-sm text-green-700 dark:text-green-400">
            {t('businessProfile.verified')}
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {!isExpanded ? (
            <Button
              testID="button-start-verification"
              variant="outline"
              onPress={handleExpand}
              accessibilityLabel={t('businessProfile.verifyButton')}
            >
              {t('businessProfile.verifyButton')}
            </Button>
          ) : (
            <View className="gap-3">
              {/* Search input */}
              <View
                className={cn(
                  'h-12 flex-row items-center rounded-xl border px-4',
                  'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
              >
                <TextInput
                  ref={searchInputRef}
                  value={searchText}
                  onChangeText={(text) => {
                    setSearchText(text);
                    if (selectedPlace) setSelectedPlace(null);
                  }}
                  placeholder={t('businessProfile.verifySearchPlaceholder')}
                  placeholderTextColor={placeholderColor}
                  accessibilityLabel={t('businessProfile.verifySearch')}
                  className="flex-1 text-base text-gray-900 dark:text-white"
                />
                {isSearching && (
                  <ActivityIndicator color={iconColors.primaryLight} size="small" />
                )}
              </View>

              {/* Search results */}
              {debouncedQuery.length >= 2 && !selectedPlace && places && places.length > 0 && (
                <View className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
                  {places.map((item, index) => (
                    <Pressable
                      key={item.placeId}
                      onPress={() => handleSelectPlace(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.name}, ${item.address}`}
                      className={cn(
                        'px-4 py-3 active:bg-gray-50 dark:active:bg-gray-800',
                        index < places.length - 1 &&
                          'border-b border-gray-100 dark:border-gray-800',
                      )}
                    >
                      <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                        {item.name}
                      </Text>
                      <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {item.address}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Selected place confirmation */}
              {selectedPlace && (
                <View className="gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-800 dark:bg-indigo-950">
                  <Text className="text-xs font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                    {t('businessProfile.verifyConfirm')}
                  </Text>
                  <Text className="text-base font-bold text-gray-900 dark:text-white">
                    {selectedPlace.name}
                  </Text>
                  <Text className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedPlace.address}
                  </Text>

                  <Button
                    variant="primary"
                    onPress={handleVerify}
                    loading={verifyMutation.isPending}
                    accessibilityLabel={t('businessProfile.verifyConfirm')}
                  >
                    {t('businessProfile.verifyConfirm')}
                  </Button>

                  <Pressable
                    onPress={handleBack}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.back')}
                    className="items-center py-1"
                  >
                    <Text className="text-sm text-gray-500 dark:text-gray-400">
                      {t('common.back')}
                    </Text>
                  </Pressable>
                </View>
              )}

              {verifyMutation.isError && (
                <Text className="text-sm text-red-500">
                  {t('businessProfile.verifyError')}
                </Text>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}
