import { forwardRef, useImperativeHandle, useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { usePlacesSearch } from '../../queries/usePlacesSearch';
import { useOnboardingStore } from '../../stores/useOnboardingStore';
import type { GooglePlace } from '../../services/onboarding.service';
import type { StepRef } from './Step1BasicInfo';
import { placeholderColor, iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface Step7VerificationProps {
  onSkip: () => void;
  onVerified: () => void;
}

export const Step7Verification = forwardRef<StepRef, Step7VerificationProps>(
  ({ onSkip, onVerified }, ref) => {
    const { t } = useTranslation();
    const step2 = useOnboardingStore((s) => s.step2);
    const [searchText, setSearchText] = useState('');
    const [selectedPlace, setSelectedPlace] = useState<GooglePlace | null>(null);
    const [isVerified, setIsVerified] = useState(false);

    const debouncedQuery = useDebounce(searchText, 300);
    const lat = step2?.latitude ?? 50.4501;
    const lng = step2?.longitude ?? 30.5234;

    const { data: places, isFetching } = usePlacesSearch({
      query: debouncedQuery,
      lat,
      lng,
    });

    useImperativeHandle(ref, () => ({
      submit: () => Promise.resolve(true),
    }), []);

    const store = useOnboardingStore();

    const handleConfirmPlace = () => {
      if (!selectedPlace) return;
      // Store the placeId — completeOnboarding will call verifyBusiness once during final submission
      store.setStepData(7, { placeId: selectedPlace.placeId });
      setIsVerified(true);
      onVerified();
    };

    return (
      <View className="gap-5 px-4">
        <View>
          <Text className="mb-1 text-2xl font-bold text-gray-900 dark:text-white">
            {t('onboarding.step7.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step7.subtitle')}
          </Text>
        </View>

        {isVerified ? (
          <View className="items-center gap-4 rounded-xl bg-green-50 p-6 dark:bg-green-950">
            <Text className="text-4xl">✓</Text>
            <Text className="text-lg font-bold text-green-700 dark:text-green-400">
              {t('onboarding.step7.verified')}
            </Text>
            <Text className="text-center text-sm text-green-600 dark:text-green-500">
              {t('onboarding.step7.subtitle')}
            </Text>
          </View>
        ) : (
          <>
            <View className="gap-2">
              <View
                className={cn(
                  'h-12 flex-row items-center rounded-xl border px-4',
                  'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
              >
                <TextInput
                  value={searchText}
                  onChangeText={(text) => {
                    setSearchText(text);
                    if (selectedPlace) setSelectedPlace(null);
                  }}
                  placeholder={t('onboarding.step7.searchPlaceholder')}
                  placeholderTextColor={placeholderColor}
                  accessibilityLabel={t('onboarding.step7.searchPlaceholder')}
                  testID="input-place-search"
                  className="flex-1 text-base text-gray-900 dark:text-white"
                />
                {isFetching && <ActivityIndicator color={iconColors.primaryLight} size="small" />}
              </View>

              {debouncedQuery.length >= 2 && !selectedPlace && places && places.length > 0 && (
                <View className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
                  {places.map((item, index) => (
                    <Pressable
                      key={item.placeId}
                      onPress={() => {
                        setSelectedPlace(item);
                        setSearchText(item.name);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.name}, ${item.address}`}
                      className={cn(
                        'px-4 py-3',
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
            </View>

            {selectedPlace && (
              <View className="gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
                <Text className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {t('onboarding.step7.confirmPlace')}
                </Text>
                <Text className="text-base font-bold text-gray-900 dark:text-white">
                  {selectedPlace.name}
                </Text>
                <Text className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedPlace.address}
                </Text>

                <Pressable
                  onPress={handleConfirmPlace}
                  accessibilityRole="button"
                  accessibilityLabel={t('onboarding.step7.confirmPlace')}
                  testID="button-confirm-place"
                  className="items-center rounded-xl bg-blue-500 py-3"
                >
                  <Text className="text-base font-semibold text-white">
                    {t('onboarding.step7.confirmPlace')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setSelectedPlace(null)}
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
          </>
        )}

        <Pressable
          onPress={onSkip}
          accessibilityRole="button"
          accessibilityLabel={t('onboarding.nav.skip')}
          testID="button-skip"
          className="items-center py-3"
        >
          <Text className="text-base text-gray-500 underline dark:text-gray-400">
            {t('onboarding.nav.skip')}
          </Text>
        </Pressable>
      </View>
    );
  },
);

Step7Verification.displayName = 'Step7Verification';
