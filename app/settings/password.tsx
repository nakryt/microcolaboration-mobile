import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextInput } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { apiCall } from '@/shared/api/client';
import { placeholderColor } from '@/shared/constants/colors';

const PasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(12).max(128),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwords_do_not_match',
  });

type PasswordFormValues = z.infer<typeof PasswordSchema>;

export default function ChangePasswordScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);
    const result = await apiCall<void>('/users/settings/password', {
      method: 'PATCH',
      body: { currentPassword: data.currentPassword, newPassword: data.newPassword },
    });

    if (!result.ok) {
      if (result.status === 401) {
        setServerError(t('settings.wrongCurrentPassword'));
      } else {
        setServerError(t('common.genericError'));
      }
      return;
    }

    Alert.alert('', t('settings.passwordChanged'), [
      { text: t('common.confirm'), onPress: () => router.back() },
    ]);
  });

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <ScrollView
        contentContainerClassName="pb-8"
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="flex-row items-center gap-3 px-4 pb-4 pt-6">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            className="h-12 w-12 items-center justify-center rounded-full active:bg-gray-100 dark:active:bg-gray-800"
          >
            <Text className="text-2xl text-gray-900 dark:text-white">‹</Text>
          </Pressable>
          <Text
            className="text-xl font-bold text-gray-900 dark:text-white"
            accessibilityRole="header"
          >
            {t('settings.changePassword')}
          </Text>
        </View>

        <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
          {/* Current password */}
          <Controller
            control={control}
            name="currentPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t('settings.currentPassword')}
                </Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel={t('settings.currentPassword')}
                  className="min-h-[48px] text-base text-gray-900 dark:text-white"
                  placeholderTextColor={placeholderColor}
                  placeholder="••••••••"
                />
                {errors.currentPassword && (
                  <Text className="mt-1 text-xs text-red-500">
                    {t('common.required')}
                  </Text>
                )}
              </View>
            )}
          />

          {/* New password */}
          <Controller
            control={control}
            name="newPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t('settings.newPassword')}
                </Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry
                  autoComplete="new-password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel={t('settings.newPassword')}
                  className="min-h-[48px] text-base text-gray-900 dark:text-white"
                  placeholderTextColor={placeholderColor}
                  placeholder="••••••••"
                />
                {errors.newPassword && (
                  <Text className="mt-1 text-xs text-red-500">
                    {t('settings.passwordMinLength')}
                  </Text>
                )}
              </View>
            )}
          />

          {/* Confirm password */}
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="px-4 py-3">
                <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t('settings.confirmPassword')}
                </Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry
                  autoComplete="new-password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  accessibilityLabel={t('settings.confirmPassword')}
                  className="min-h-[48px] text-base text-gray-900 dark:text-white"
                  placeholderTextColor={placeholderColor}
                  placeholder="••••••••"
                />
                {errors.confirmPassword && (
                  <Text className="mt-1 text-xs text-red-500">
                    {t('settings.passwordsDoNotMatch')}
                  </Text>
                )}
              </View>
            )}
          />
        </View>

        {/* Server error */}
        {serverError !== null && (
          <View className="mx-4 mt-3 rounded-lg bg-red-50 px-4 py-3 dark:bg-red-950">
            <Text className="text-sm text-red-600 dark:text-red-400">{serverError}</Text>
          </View>
        )}

        {/* Submit */}
        <View className="mx-4 mt-6">
          <Pressable
            onPress={onSubmit}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel={t('settings.save')}
            accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
            className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
          >
            {isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-semibold text-white">
                {t('settings.save')}
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
