import { forwardRef, useImperativeHandle } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/shared/lib/cn';
import { Skeleton } from '@/components/ui/Skeleton';
import { Step5Schema, type Step5Data } from '../../utils/validation';
import { useAudienceTypes } from '../../queries/useAudienceTypes';
import type { StepRef } from './Step1BasicInfo';
import { useTranslation } from '@/shared/i18n/useTranslation';
import i18n from '@/shared/i18n';

interface Step5AudienceProps {
  onValidSubmit: (data: Step5Data) => void;
  defaultValues?: Step5Data;
}

export const Step5Audience = forwardRef<StepRef, Step5AudienceProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t } = useTranslation();
    const { data: audienceTypes, isLoading, isError, refetch } = useAudienceTypes();

    const {
      control,
      handleSubmit,
      watch,
      setValue,
      formState: { errors },
    } = useForm<Step5Data>({
      resolver: zodResolver(Step5Schema),
      defaultValues: defaultValues ?? { audienceTypeIds: [] },
    });

    const selected = watch('audienceTypeIds');

    const toggleId = (id: string) => {
      const next = selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id];
      setValue('audienceTypeIds', next, { shouldValidate: true });
    };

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
            {t('onboarding.step5.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step5.subtitle')}
          </Text>
        </View>

        <Controller
          control={control}
          name="audienceTypeIds"
          render={() => (
            <View className="gap-3">
              {isLoading ? (
                <View className="flex-row flex-wrap gap-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-24 rounded-full" />
                  ))}
                </View>
              ) : isError ? (
                <View className="items-center gap-3 py-6">
                  <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
                    {t('onboarding.step5.loadError')}
                  </Text>
                  <Pressable
                    onPress={() => void refetch()}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.retry')}
                    className="rounded-lg bg-blue-500 px-4 py-2"
                  >
                    <Text className="text-sm font-semibold text-white">{t('common.retry')}</Text>
                  </Pressable>
                </View>
              ) : (
                <View className="flex-row flex-wrap gap-2">
                  {audienceTypes?.map((type) => {
                    const isSelected = selected.includes(type.id);
                    const label = i18n.language === 'uk' ? type.nameUk : type.nameEn;
                    return (
                      <Pressable
                        key={type.id}
                        onPress={() => toggleId(type.id)}
                        accessibilityRole="checkbox"
                        accessibilityLabel={label}
                        accessibilityState={{ checked: isSelected }}
                        className={cn(
                          'flex-row items-center gap-1.5 rounded-full border-2 px-4 py-2',
                          isSelected
                            ? 'border-blue-500 bg-blue-100 dark:border-blue-400 dark:bg-blue-900'
                            : 'border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-800',
                        )}
                      >
                        {type.icon ? (
                          <Text className="text-base">{type.icon}</Text>
                        ) : null}
                        <Text
                          className={cn(
                            'text-sm font-medium',
                            isSelected
                              ? 'text-blue-700 dark:text-blue-300'
                              : 'text-gray-700 dark:text-gray-300',
                          )}
                        >
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {errors.audienceTypeIds && (
                <Text testID="text-error-audience" className="text-sm text-red-500">
                  {errors.audienceTypeIds.message}
                </Text>
              )}
            </View>
          )}
        />
      </View>
    );
  },
);

Step5Audience.displayName = 'Step5Audience';
