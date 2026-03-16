import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { apiCall } from '@/shared/api/client';
import { placeholderColor } from '@/shared/constants/colors';
import { useAuthStore } from '@/stores/useAuthStore';

const ProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

type ProfileFormValues = z.infer<typeof ProfileSchema>;

export default function EditProfileScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
    },
  });

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);
    const result = await apiCall<void>('/users/settings/profile', {
      method: 'PATCH',
      body: { name: data.name },
    });

    if (!result.ok) {
      setServerError(t('common.genericError'));
      return;
    }

    // Update local store so changes are reflected immediately
    if (user !== null) {
      setUser({ ...user, name: data.name });
    }

    Alert.alert('', t('settings.profileUpdated'), [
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
            {t('settings.editProfile')}
          </Text>
        </View>

        <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
          {/* Name field — editable */}
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t('settings.name')}
                </Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="name"
                  accessibilityLabel={t('settings.name')}
                  className="min-h-[48px] text-base text-gray-900 dark:text-white"
                  placeholderTextColor={placeholderColor}
                  placeholder={t('settings.name')}
                />
                {errors.name && (
                  <Text className="mt-1 text-xs text-red-500">
                    {t('common.required')}
                  </Text>
                )}
              </View>
            )}
          />

          {/* Email field — read-only */}
          <View className="px-4 py-3">
            <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
              {t('settings.email')}
            </Text>
            <TextInput
              value={user?.email ?? ''}
              editable={false}
              accessibilityLabel={t('settings.email')}
              className="min-h-[48px] text-base text-gray-400 dark:text-gray-600"
            />
          </View>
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
