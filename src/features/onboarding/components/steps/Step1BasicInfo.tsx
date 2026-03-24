import {
  forwardRef,
  useImperativeHandle,
  useState,
} from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { Step1Schema, type Step1Data } from '../../utils/validation';
import { useCategories } from '../../queries/useCategories';
import { placeholderColor } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { localiseCategoryName } from '@/shared/lib/category-translations';

export interface StepRef {
  submit: () => Promise<boolean>;
}

interface Step1BasicInfoProps {
  onValidSubmit: (data: Step1Data) => void;
  defaultValues?: Step1Data;
}

export const Step1BasicInfo = forwardRef<StepRef, Step1BasicInfoProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t, i18n } = useTranslation();
    const [showCategories, setShowCategories] = useState(false);
    const { data: categories, isLoading: categoriesLoading, isError: categoriesError, refetch: refetchCategories } = useCategories();

    const {
      control,
      handleSubmit,
      watch,
      setValue,
      formState: { errors },
    } = useForm<Step1Data>({
      resolver: zodResolver(Step1Schema),
      defaultValues: defaultValues ?? { name: '', description: '', categoryId: '' },
    });

    const categoryId = watch('categoryId');

    const selectedCategory = categories?.find((c) => c.id === categoryId);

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
          <Text testID="text-title" className="mb-1 text-2xl font-bold text-gray-900 dark:text-white">
            {t('onboarding.step1.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step1.subtitle')}
          </Text>
        </View>

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-1.5">
              <Input
                label={`${t('onboarding.step1.nameLabel')} *`}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
                maxLength={200}
                placeholder={t('onboarding.step1.namePlaceholder')}
                accessibilityLabel={t('onboarding.step1.nameLabel')}
                testID="input-name"
              />
              <Text className="text-right text-xs text-gray-400">
                {(value ?? '').length}/200
              </Text>
            </View>
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-1.5">
              <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('onboarding.step1.descriptionLabel')} ({t('common.optional')})
              </Text>
              <TextInput
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                numberOfLines={4}
                maxLength={2000}
                placeholder={t('onboarding.step1.descriptionPlaceholder')}
                placeholderTextColor={placeholderColor}
                accessibilityLabel={t('onboarding.step1.descriptionLabel')}
                testID="input-description"
                className={cn(
                  'min-h-[96px] rounded-xl border px-4 py-3 text-base text-gray-900 dark:text-white',
                  errors.description
                    ? 'border-red-500 bg-red-50 dark:bg-red-950'
                    : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
                )}
                textAlignVertical="top"
              />
              {errors.description && (
                <Text className="text-sm text-red-500">{errors.description.message}</Text>
              )}
              <Text className="text-right text-xs text-gray-400">
                {(value ?? '').length}/2000
              </Text>
            </View>
          )}
        />

        <View className="gap-1.5">
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('onboarding.step1.categoryLabel')} ({t('common.optional')})
          </Text>
          <Pressable
            onPress={() => setShowCategories(true)}
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.step1.categoryPlaceholder')}
            testID="button-category-picker"
            className={cn(
              'h-12 flex-row items-center justify-between rounded-xl border px-4',
              'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
            )}
          >
            <Text
              className={cn(
                'text-base',
                selectedCategory
                  ? 'text-gray-900 dark:text-white'
                  : 'text-gray-400',
              )}
            >
              {selectedCategory ? localiseCategoryName(selectedCategory.name, i18n.language) : t('onboarding.step1.categoryPlaceholder')}
            </Text>
            <Text className="text-gray-400">›</Text>
          </Pressable>
        </View>

        <Modal
          visible={showCategories}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowCategories(false)}
        >
          <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
            <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-4 dark:border-gray-800">
              <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                {t('onboarding.step1.categoryPlaceholder')}
              </Text>
              <Pressable
                onPress={() => setShowCategories(false)}
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
                className="rounded-lg p-2"
              >
                <Text className="text-base text-blue-500">{t('common.close')}</Text>
              </Pressable>
            </View>

            <ScrollView className="flex-1">
              {categoriesLoading ? (
                <View className="gap-3 p-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </View>
              ) : categoriesError ? (
                <View className="items-center gap-3 p-8">
                  <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
                    {t('onboarding.step1.categoriesError')}
                  </Text>
                  <Pressable
                    onPress={() => void refetchCategories()}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.retry')}
                    className="rounded-lg bg-blue-500 px-4 py-2"
                  >
                    <Text className="text-sm font-semibold text-white">{t('common.retry')}</Text>
                  </Pressable>
                </View>
              ) : (
                categories?.map((cat) => (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      setValue('categoryId', cat.id);
                      setShowCategories(false);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={localiseCategoryName(cat.name, i18n.language)}
                    accessibilityState={{ selected: categoryId === cat.id }}
                    className={cn(
                      'border-b border-gray-100 px-4 py-4 dark:border-gray-800',
                      categoryId === cat.id && 'bg-blue-50 dark:bg-blue-950',
                    )}
                  >
                    <Text
                      className={cn(
                        'text-base',
                        categoryId === cat.id
                          ? 'font-semibold text-blue-600 dark:text-blue-400'
                          : 'text-gray-900 dark:text-white',
                      )}
                    >
                      {localiseCategoryName(cat.name, i18n.language)}
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </View>
    );
  },
);

Step1BasicInfo.displayName = 'Step1BasicInfo';
