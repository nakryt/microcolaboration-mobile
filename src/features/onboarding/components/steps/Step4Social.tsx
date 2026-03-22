import { forwardRef, useImperativeHandle } from 'react';
import { View, Text, TextInput } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/shared/lib/cn';
import { Input } from '@/components/ui/Input';
import { Step4Schema, type Step4Data } from '../../utils/validation';
import type { StepRef } from './Step1BasicInfo';
import { placeholderColor } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface Step4SocialProps {
  onValidSubmit: (data: Step4Data) => void;
  defaultValues?: Step4Data;
}

export const Step4Social = forwardRef<StepRef, Step4SocialProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t } = useTranslation();
    const {
      control,
      handleSubmit,
      formState: { errors },
    } = useForm<Step4Data>({
      resolver: zodResolver(Step4Schema),
      defaultValues: defaultValues ?? {
        instagramHandle: '',
        instagramFollowers: undefined,
        website: '',
        phone: '',
      },
    });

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
      <View className="gap-5 px-4">
        <View>
          <Text className="mb-1 text-2xl font-bold text-gray-900 dark:text-white">
            {t('onboarding.step4.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step4.subtitle')}
          </Text>
        </View>

        <Controller
          control={control}
          name="instagramHandle"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('onboarding.step4.instagramLabel')}
              </Text>
              <View className="flex-row items-center">
                <View className="h-12 items-center justify-center rounded-l-xl border border-r-0 border-gray-200 bg-gray-100 px-3 dark:border-gray-700 dark:bg-gray-800">
                  <Text className="text-base text-gray-500 dark:text-gray-400">@</Text>
                </View>
                <TextInput
                  value={value ?? ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="username"
                  placeholderTextColor={placeholderColor}
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel="Instagram handle"
                  testID="input-instagram-handle"
                  className={cn(
                    'h-12 flex-1 rounded-r-xl border px-4 text-base text-gray-900 dark:text-white',
                    errors.instagramHandle
                      ? 'border-red-500 bg-red-50 dark:bg-red-950'
                      : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                  )}
                />
              </View>
              {errors.instagramHandle && (
                <Text className="text-sm text-red-500">{errors.instagramHandle.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="instagramFollowers"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('onboarding.step4.followersLabel')}
              </Text>
              <TextInput
                value={value !== undefined ? String(value) : ''}
                onChangeText={(text) => {
                  const parsed = parseInt(text, 10);
                  onChange(isNaN(parsed) ? undefined : parsed);
                }}
                onBlur={onBlur}
                keyboardType="numeric"
                placeholder={t('onboarding.step4.followersPlaceholder')}
                placeholderTextColor={placeholderColor}
                accessibilityLabel={t('onboarding.step4.followersLabel')}
                testID="input-instagram-followers"
                className={cn(
                  'h-12 rounded-xl border px-4 text-base text-gray-900 dark:text-white',
                  errors.instagramFollowers
                    ? 'border-red-500 bg-red-50 dark:bg-red-950'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
              />
              {errors.instagramFollowers && (
                <Text className="text-sm text-red-500">{errors.instagramFollowers.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="website"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t('onboarding.step4.websiteLabel')}
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.website?.message}
              placeholder={t('onboarding.step4.websitePlaceholder')}
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel={t('onboarding.step4.websiteLabel')}
              testID="input-website"
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t('onboarding.step4.phoneLabel')}
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.phone?.message}
              placeholder={t('onboarding.step4.phonePlaceholder')}
              keyboardType="phone-pad"
              accessibilityLabel={t('onboarding.step4.phoneLabel')}
              testID="input-phone"
            />
          )}
        />
      </View>
    );
  },
);

Step4Social.displayName = 'Step4Social';
