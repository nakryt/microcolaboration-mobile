import { forwardRef, useImperativeHandle, useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import Reanimated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/shared/lib/cn';
import { Skeleton } from '@/components/ui/Skeleton';
import { Step6Schema, type Step6Data } from '../../utils/validation';
import { useResourceTypes } from '../../queries/useResourceTypes';
import type { StepRef } from './Step1BasicInfo';
import { placeholderColor } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import i18n from '@/shared/i18n';

interface Step6ResourcesProps {
  onValidSubmit: (data: Step6Data) => void;
  defaultValues?: Step6Data;
}

export const Step6Resources = forwardRef<StepRef, Step6ResourcesProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t } = useTranslation();
    const { data: resourceTypes, isLoading, isError, refetch } = useResourceTypes();
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

    const {
      control,
      handleSubmit,
      watch,
      setValue,
      formState: { errors },
    } = useForm<Step6Data>({
      resolver: zodResolver(Step6Schema),
      defaultValues: defaultValues ?? { resourceTypeIds: [], resources: [] },
    });

    const { fields, append, remove } = useFieldArray({ control, name: 'resources' });
    const selectedIds = watch('resourceTypeIds');

    const toggleResource = (id: string, name: string) => {
      if (selectedIds.includes(id)) {
        const next = selectedIds.filter((s) => s !== id);
        setValue('resourceTypeIds', next, { shouldValidate: true });

        const idx = fields.findIndex((f) => f.resourceTypeId === id);
        if (idx !== -1) remove(idx);

        setExpandedIds((prev) => {
          const s = new Set(prev);
          s.delete(id);
          return s;
        });
      } else {
        setValue('resourceTypeIds', [...selectedIds, id], { shouldValidate: true });
        append({ resourceTypeId: id, title: name });
      }
    };

    const toggleExpand = (id: string) => {
      setExpandedIds((prev) => {
        const s = new Set(prev);
        if (s.has(id)) s.delete(id);
        else s.add(id);
        return s;
      });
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
            {t('onboarding.step6.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step6.subtitle')}
          </Text>
        </View>

        {isLoading ? (
          <View className="flex-row flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-28 rounded-full" />
            ))}
          </View>
        ) : isError ? (
          <View className="items-center gap-3 py-6">
            <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
              {t('onboarding.step6.loadError')}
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
            {resourceTypes?.map((type) => {
              const isSelected = selectedIds.includes(type.id);
              const label = i18n.language === 'uk' ? type.nameUk : type.nameEn;
              return (
                <Pressable
                  key={type.id}
                  onPress={() => toggleResource(type.id, label)}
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

        {errors.resourceTypeIds && (
          <Text testID="text-error-resources" className="text-sm text-red-500">{errors.resourceTypeIds.message}</Text>
        )}

        {fields.map((field, index) => {
          const found = resourceTypes?.find((rt) => rt.id === field.resourceTypeId);
          const typeName = found
            ? (i18n.language === 'uk' ? found.nameUk : found.nameEn)
            : field.resourceTypeId;
          const isExpanded = expandedIds.has(field.resourceTypeId);

          return (
            <View
              key={field.id}
              className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <Pressable
                onPress={() => toggleExpand(field.resourceTypeId)}
                accessibilityRole="button"
                accessibilityLabel={t('onboarding.step6.configureResource', { name: typeName })}
                accessibilityState={{ expanded: isExpanded }}
                className="flex-row items-center justify-between bg-gray-50 px-4 py-3 dark:bg-gray-900"
              >
                <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                  {typeName}
                </Text>
                <Text className="text-gray-400">{isExpanded ? '▲' : '▼'}</Text>
              </Pressable>

              {isExpanded && (
                <Reanimated.View
                  entering={FadeIn.duration(200)}
                  exiting={FadeOut.duration(150)}
                  className="gap-3 p-4"
                >
                  <Controller
                    control={control}
                    name={`resources.${index}.title`}
                    render={({ field: f }) => (
                      <View className="gap-1">
                        <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
                          {t('onboarding.step6.resourceNameLabel')}
                        </Text>
                        <TextInput
                          value={f.value ?? ''}
                          onChangeText={f.onChange}
                          onBlur={f.onBlur}
                          placeholder={typeName}
                          placeholderTextColor={placeholderColor}
                          accessibilityLabel={t('onboarding.step6.resourceNameLabel')}
                          testID={`input-resource-${index}-title`}
                          className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                      </View>
                    )}
                  />

                  <Controller
                    control={control}
                    name={`resources.${index}.description`}
                    render={({ field: f }) => (
                      <View className="gap-1">
                        <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
                          {t('onboarding.step6.resourceDescLabel')}
                        </Text>
                        <TextInput
                          value={f.value ?? ''}
                          onChangeText={f.onChange}
                          onBlur={f.onBlur}
                          multiline
                          numberOfLines={3}
                          placeholder={t('onboarding.step6.resourceDescPlaceholder')}
                          placeholderTextColor={placeholderColor}
                          accessibilityLabel={t('onboarding.step6.resourceDescLabel')}
                          testID={`input-resource-${index}-description`}
                          textAlignVertical="top"
                          className="min-h-[72px] rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                      </View>
                    )}
                  />

                  <View className="flex-row gap-3">
                    <Controller
                      control={control}
                      name={`resources.${index}.quantity`}
                      render={({ field: f }) => (
                        <View className="flex-1 gap-1">
                          <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            {t('onboarding.step6.quantityLabel')}
                          </Text>
                          <TextInput
                            value={f.value !== undefined ? String(f.value) : ''}
                            onChangeText={(text) => {
                              const n = parseInt(text, 10);
                              f.onChange(isNaN(n) ? undefined : n);
                            }}
                            onBlur={f.onBlur}
                            keyboardType="numeric"
                            placeholder={t('onboarding.step6.quantityPlaceholder')}
                            placeholderTextColor={placeholderColor}
                            accessibilityLabel={t('onboarding.step6.quantityLabel')}
                            testID={`input-resource-${index}-quantity`}
                            className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                          />
                        </View>
                      )}
                    />

                    <Controller
                      control={control}
                      name={`resources.${index}.unit`}
                      render={({ field: f }) => (
                        <View className="flex-1 gap-1">
                          <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            {t('onboarding.step6.unitLabel')}
                          </Text>
                          <TextInput
                            value={f.value ?? ''}
                            onChangeText={f.onChange}
                            onBlur={f.onBlur}
                            placeholder={t('onboarding.step6.unitPlaceholder')}
                            placeholderTextColor={placeholderColor}
                            accessibilityLabel={t('onboarding.step6.unitLabel')}
                            testID={`input-resource-${index}-unit`}
                            className="h-10 rounded-lg border border-gray-200 px-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                          />
                        </View>
                      )}
                    />
                  </View>
                </Reanimated.View>
              )}
            </View>
          );
        })}
      </View>
    );
  },
);

Step6Resources.displayName = 'Step6Resources';
