import { useState } from 'react';
import { View, Text, Pressable, Alert, TextInput, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { apiCall } from '@/shared/api/client';
import { placeholderColor } from '@/shared/constants/colors';
import { useAuthStore } from '@/stores/useAuthStore';
import { SettingsLayout } from '@/components/ui/SettingsLayout';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { usePickAndUploadAvatar } from '@/features/settings/queries/useUploadAvatar';

// ─── Profile form schema ──────────────────────────────────────────────────────

const ProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

type ProfileFormValues = z.infer<typeof ProfileSchema>;

// ─── Password form schema ─────────────────────────────────────────────────────

const PasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z
      .string()
      .min(12)
      .max(128)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])/,
        'password_complexity',
      ),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwords_do_not_match',
  });

type PasswordFormValues = z.infer<typeof PasswordSchema>;

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function EditProfileScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, setUser } = useAuthStore();

  const [profileServerError, setProfileServerError] = useState<string | null>(null);
  const [passwordServerError, setPasswordServerError] = useState<string | null>(null);

  const { pickAndUpload, isUploading, isError: isAvatarError, validationError: avatarValidationError } = usePickAndUploadAvatar();

  // ── Profile form ────────────────────────────────────────────────────────────
  const {
    control: profileControl,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: isProfileSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
    },
  });

  const onProfileSubmit = handleProfileSubmit(async (data) => {
    setProfileServerError(null);
    const result = await apiCall<void>('/users/settings/profile', {
      method: 'PATCH',
      body: { name: data.name },
    });

    if (!result.ok) {
      setProfileServerError(t('common.genericError'));
      return;
    }

    if (user !== null) {
      setUser({ ...user, name: data.name });
    }

    Alert.alert('', t('settings.profileUpdated'), [
      { text: t('common.confirm'), onPress: () => router.back() },
    ]);
  });

  // ── Password form ───────────────────────────────────────────────────────────
  const {
    control: passwordControl,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onPasswordSubmit = handlePasswordSubmit(async (data) => {
    setPasswordServerError(null);
    const result = await apiCall<void>('/users/settings/password', {
      method: 'PATCH',
      body: { currentPassword: data.currentPassword, newPassword: data.newPassword },
    });

    if (!result.ok) {
      if (result.status === 401) {
        setPasswordServerError(t('settings.wrongCurrentPassword'));
      } else {
        setPasswordServerError(t('common.genericError'));
      }
      return;
    }

    resetPasswordForm();
    Alert.alert('', t('settings.passwordChanged'), [
      { text: t('common.confirm') },
    ]);
  });

  // ── Avatar ──────────────────────────────────────────────────────────────────
  const safeAvatarUrl = isSafeImageUrl(user?.avatarUrl ?? null) ? (user?.avatarUrl ?? null) : null;
  const avatarInitial = (user?.name ?? user?.email ?? '?').charAt(0).toUpperCase();

  const handleAvatarPress = () => {
    if (isUploading) return;
    void pickAndUpload().catch(() => {
      // validation errors surface via validationError state
    });
  };

  return (
    <SettingsLayout title={t('settings.editProfile')}>
      {/* ── Section 1: Avatar ─────────────────────────────────────────────── */}
      <View className="items-center py-6">
        <Pressable
          onPress={handleAvatarPress}
          disabled={isUploading}
          accessibilityRole="button"
          accessibilityLabel={t('settings.changeAvatar')}
          accessibilityState={{ busy: isUploading }}
          className="items-center gap-2 active:opacity-70"
        >
          <View className="relative">
            <View className="h-24 w-24 overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900">
              {safeAvatarUrl ? (
                <Image
                  key={safeAvatarUrl}
                  source={{ uri: safeAvatarUrl }}
                  style={{ width: 96, height: 96 }}
                  contentFit="cover"
                  placeholder={DEFAULT_BLURHASH}
                  accessibilityLabel={user?.name ?? t('settings.userAvatar')}
                />
              ) : (
                <View className="h-24 w-24 items-center justify-center">
                  <Text className="text-3xl font-bold text-indigo-600 dark:text-indigo-300">
                    {avatarInitial}
                  </Text>
                </View>
              )}
            </View>

            {/* Badge */}
            <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full bg-indigo-500">
              {isUploading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-xs font-bold text-white">+</Text>
              )}
            </View>
          </View>

          <Text className="text-sm font-medium text-indigo-500">
            {isUploading ? t('settings.avatarUploading') : t('settings.changeAvatar')}
          </Text>
        </Pressable>

        {(isAvatarError || avatarValidationError !== null) && (
          <Text className="mt-1 text-xs text-red-500">
            {avatarValidationError !== null ? t(avatarValidationError) : t('settings.avatarError')}
          </Text>
        )}
      </View>

      {/* ── Section 2: Profile ────────────────────────────────────────────── */}
      <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        {/* Name field — editable */}
        <Controller
          control={profileControl}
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
              {profileErrors.name && (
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

      {/* Profile server error */}
      {profileServerError !== null && (
        <View className="mx-4 mt-3 rounded-lg bg-red-50 px-4 py-3 dark:bg-red-950">
          <Text className="text-sm text-red-600 dark:text-red-400">{profileServerError}</Text>
        </View>
      )}

      {/* Profile submit */}
      <View className="mx-4 mt-6">
        <Pressable
          onPress={onProfileSubmit}
          disabled={isProfileSubmitting}
          accessibilityRole="button"
          accessibilityLabel={t('settings.saveProfile')}
          accessibilityState={{ disabled: isProfileSubmitting, busy: isProfileSubmitting }}
          className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
        >
          {isProfileSubmitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-base font-semibold text-white">
              {t('settings.save')}
            </Text>
          )}
        </Pressable>
      </View>

      {/* ── Section 3: Change Password ────────────────────────────────────── */}
      <Text className="mx-4 mb-2 mt-6 px-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {t('settings.changePasswordSection')}
      </Text>

      <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        {/* Current password */}
        <Controller
          control={passwordControl}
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
              {passwordErrors.currentPassword && (
                <Text className="mt-1 text-xs text-red-500">
                  {t('common.required')}
                </Text>
              )}
            </View>
          )}
        />

        {/* New password */}
        <Controller
          control={passwordControl}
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
              {passwordErrors.newPassword && (
                <Text className="mt-1 text-xs text-red-500">
                  {t('settings.passwordMinLength')}
                </Text>
              )}
            </View>
          )}
        />

        {/* Confirm password */}
        <Controller
          control={passwordControl}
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
              {passwordErrors.confirmPassword && (
                <Text className="mt-1 text-xs text-red-500">
                  {t('settings.passwordsDoNotMatch')}
                </Text>
              )}
            </View>
          )}
        />
      </View>

      {/* Password server error */}
      {passwordServerError !== null && (
        <View className="mx-4 mt-3 rounded-lg bg-red-50 px-4 py-3 dark:bg-red-950">
          <Text className="text-sm text-red-600 dark:text-red-400">{passwordServerError}</Text>
        </View>
      )}

      {/* Password submit */}
      <View className="mx-4 mt-6 mb-8">
        <Pressable
          onPress={onPasswordSubmit}
          disabled={isPasswordSubmitting}
          accessibilityRole="button"
          accessibilityLabel={t('settings.savePassword')}
          accessibilityState={{ disabled: isPasswordSubmitting, busy: isPasswordSubmitting }}
          className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
        >
          {isPasswordSubmitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-base font-semibold text-white">
              {t('settings.save')}
            </Text>
          )}
        </Pressable>
      </View>
    </SettingsLayout>
  );
}
