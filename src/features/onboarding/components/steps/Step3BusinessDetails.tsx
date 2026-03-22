import { forwardRef, useImperativeHandle } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/shared/lib/cn';
import { Step3Schema, type Step3Data } from '../../utils/validation';
import type { StepRef } from './Step1BasicInfo';
import type { PriceRange, AudienceSize } from '@/shared/types/business';
import { placeholderColor } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface Step3BusinessDetailsProps {
  onValidSubmit: (data: Step3Data) => void;
  defaultValues?: Step3Data;
}

const priceRanges: { value: PriceRange; label: string; emoji: string }[] = [
  { value: 'budget', label: 'Бюджет', emoji: '💰' },
  { value: 'mid', label: 'Середній', emoji: '💳' },
  { value: 'premium', label: 'Преміум', emoji: '✨' },
  { value: 'luxury', label: 'Люкс', emoji: '👑' },
];

const audienceSizes: { value: AudienceSize; label: string; sub: string }[] = [
  { value: '1-10', label: 'Мікро', sub: '1–10' },
  { value: '10-50', label: 'Малий', sub: '10–50' },
  { value: '50-100', label: 'Середній', sub: '50–100' },
  { value: '100-500', label: 'Великий', sub: '100–500' },
  { value: '500-1000', label: 'Великий+', sub: '500–1000' },
  { value: '1000+', label: 'Корпорація', sub: '1000+' },
];

export const Step3BusinessDetails = forwardRef<StepRef, Step3BusinessDetailsProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t } = useTranslation();
    const {
      control,
      handleSubmit,
      setValue,
      watch,
      formState: { errors },
    } = useForm<Step3Data>({
      resolver: zodResolver(Step3Schema),
      defaultValues: defaultValues ?? {},
    });

    const priceRange = watch('priceRange');
    const audienceSize = watch('audienceSize');

    useImperativeHandle(ref, () => ({
      submit: () =>
        new Promise<boolean>((resolve) => {
          void handleSubmit(
            (data) => {
              onValidSubmit(data);
              resolve(true);
            },
            () => resolve(false),
          )();
        }),
    }), [handleSubmit, onValidSubmit]);

    return (
      <View className="gap-6 px-4">
        <View>
          <Text className="mb-1 text-2xl font-bold text-gray-900 dark:text-white">
            {t('onboarding.step3.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step3.subtitle')}
          </Text>
        </View>

        <View className="gap-3">
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('onboarding.step3.priceRangeLabel')}
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {priceRanges.map((item) => (
              <Pressable
                key={item.value}
                onPress={() =>
                  setValue('priceRange', priceRange === item.value ? undefined : item.value)
                }
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: priceRange === item.value }}
                testID={`button-price-range-${item.value}`}
                className={cn(
                  'flex-1 basis-[45%] items-center rounded-xl border-2 py-4',
                  priceRange === item.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
              >
                <Text className="text-xl">{item.emoji}</Text>
                <Text
                  className={cn(
                    'mt-1 text-sm font-semibold',
                    priceRange === item.value
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300',
                  )}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {errors.priceRange && (
            <Text className="text-sm text-red-500">{errors.priceRange.message}</Text>
          )}
        </View>

        <Controller
          control={control}
          name="averageCheckCents"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('onboarding.step3.averageCheckLabel')}
              </Text>
              <TextInput
                value={value !== undefined ? String(Math.round(value / 100)) : ''}
                onChangeText={(text) => {
                  const parsed = parseInt(text, 10);
                  onChange(isNaN(parsed) ? undefined : parsed * 100);
                }}
                onBlur={onBlur}
                keyboardType="numeric"
                placeholder={t('onboarding.step3.averageCheckPlaceholder')}
                placeholderTextColor={placeholderColor}
                accessibilityLabel={t('onboarding.step3.averageCheckLabel')}
                testID="input-average-check"
                className={cn(
                  'h-12 rounded-xl border px-4 text-base text-gray-900 dark:text-white',
                  errors.averageCheckCents
                    ? 'border-red-500 bg-red-50 dark:bg-red-950'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
              />
              {errors.averageCheckCents && (
                <Text className="text-sm text-red-500">{errors.averageCheckCents.message}</Text>
              )}
            </View>
          )}
        />

        <View className="gap-3">
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('onboarding.step3.audienceSizeLabel')}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {audienceSizes.map((item) => (
              <Pressable
                key={item.value}
                onPress={() =>
                  setValue('audienceSize', audienceSize === item.value ? undefined : item.value)
                }
                accessibilityRole="button"
                accessibilityLabel={`${item.label}: ${item.sub}`}
                accessibilityState={{ selected: audienceSize === item.value }}
                testID={`button-audience-size-${item.value}`}
                className={cn(
                  'items-center rounded-xl border-2 px-3 py-2',
                  audienceSize === item.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
              >
                <Text
                  className={cn(
                    'text-sm font-semibold',
                    audienceSize === item.value
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300',
                  )}
                >
                  {item.label}
                </Text>
                <Text className="text-xs text-gray-400">{item.sub}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    );
  },
);

Step3BusinessDetails.displayName = 'Step3BusinessDetails';
