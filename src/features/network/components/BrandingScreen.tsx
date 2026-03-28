import { useState } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator, Switch, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useBranding, useUpdateBranding, brandingKeys } from '../queries/useBranding';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { apiCallUnwrap } from '@/shared/api/client';
import { placeholderColor } from '@/shared/constants/colors';

// Hex color with optional alpha: #RGB, #RRGGBB, #RRGGBBAA
const HEX_REGEX = /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3}([0-9a-fA-F]{2})?)?$/;
// Valid subdomain: no leading/trailing hyphens, 2-63 chars
const SUBDOMAIN_REGEX = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

const BrandingSchema = z.object({
  primaryColor: z
    .string()
    .regex(HEX_REGEX, 'invalid_hex')
    .or(z.literal(''))
    .optional(),
  accentColor: z
    .string()
    .regex(HEX_REGEX, 'invalid_hex')
    .or(z.literal(''))
    .optional(),
  customSubdomain: z
    .string()
    .regex(SUBDOMAIN_REGEX, 'invalid_subdomain')
    .or(z.literal(''))
    .optional(),
  removePoweredBy: z.boolean(),
  emailBranding: z.boolean(),
  voucherBranding: z.boolean(),
});

type BrandingFormValues = z.infer<typeof BrandingSchema>;

export function BrandingScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { data: branding, isLoading, isError } = useBranding();
  const { mutate: updateBranding, isPending: isSaving } = useUpdateBranding();
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<BrandingFormValues>({
    resolver: zodResolver(BrandingSchema),
    values: branding
      ? {
          primaryColor: branding.primaryColor ?? '',
          accentColor: branding.accentColor ?? '',
          customSubdomain: branding.customSubdomain ?? '',
          removePoweredBy: branding.removePoweredBy,
          emailBranding: branding.emailBranding,
          voucherBranding: branding.voucherBranding,
        }
      : undefined,
  });

  const onSubmit = handleSubmit((data) => {
    updateBranding(
      {
        primaryColor: data.primaryColor || undefined,
        accentColor: data.accentColor || undefined,
        customSubdomain: data.customSubdomain || null,
        removePoweredBy: data.removePoweredBy,
        emailBranding: data.emailBranding,
        voucherBranding: data.voucherBranding,
      },
      {
        onSuccess: () => Alert.alert('', t('network.branding.saved')),
        onError: () => Alert.alert('', t('common.genericError')),
      },
    );
  });

  const handleLogoUpload = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    const formData = new FormData();
    // RN FormData accepts this non-standard object format for file uploads
    formData.append('file', {
      uri: asset.uri,
      name: asset.fileName ?? 'logo.jpg',
      type: asset.mimeType ?? 'image/jpeg',
    } as any);

    setIsUploading(true);
    try {
      // Do NOT set Content-Type manually — let fetch auto-generate it with the multipart boundary
      await apiCallUnwrap('/upload/logo', {
        method: 'POST',
        body: formData,
      });
      // Invalidate branding query so the new logo URL is reflected
      void queryClient.invalidateQueries({ queryKey: brandingKeys.all });
    } catch {
      Alert.alert('', t('common.genericError'));
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
        <Text className="text-base text-gray-500 dark:text-gray-400">{t('common.loadError')}</Text>
      </View>
    );
  }

  const safeLogoUrl =
    isSafeImageUrl(branding?.logoUrl ?? null) ? (branding?.logoUrl ?? null) : null;

  return (
    <Animated.View entering={FadeInDown.duration(300).springify()} className="flex-1">
      {/* Logo section */}
      <View className="mx-4 mb-6 items-center">
        <View className="mb-3 h-24 w-24 overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
          {safeLogoUrl ? (
            <Image
              source={{ uri: safeLogoUrl }}
              style={{ width: 96, height: 96 }}
              contentFit="contain"
              placeholder={DEFAULT_BLURHASH}
              accessibilityLabel={t('network.branding.logo')}
            />
          ) : (
            <View className="h-24 w-24 items-center justify-center">
              <Text className="text-3xl">🏷️</Text>
            </View>
          )}
        </View>
        <Pressable
          onPress={() => void handleLogoUpload()}
          disabled={isUploading}
          accessibilityRole="button"
          accessibilityLabel={t('network.branding.uploadLogo')}
          accessibilityState={{ busy: isUploading, disabled: isUploading }}
          testID="network-branding-upload-logo-btn"
          className="rounded-xl border border-purple-500 px-4 py-2 active:bg-purple-50 disabled:opacity-50 dark:active:bg-purple-900/20"
        >
          {isUploading ? (
            <ActivityIndicator size="small" color="#7c3aed" />
          ) : (
            <Text className="text-sm font-medium text-purple-600 dark:text-purple-400">
              {t('network.branding.uploadLogo')}
            </Text>
          )}
        </Pressable>
      </View>

      {/* Colors section */}
      <View className="mx-4 mb-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        {/* Primary color */}
        <Controller
          control={control}
          name="primaryColor"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
              <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                {t('network.branding.primaryColor')}
              </Text>
              <View className="flex-row items-center gap-3">
                {value && HEX_REGEX.test(value) && (
                  <View
                    className="h-8 w-8 rounded-lg border border-gray-200 dark:border-gray-700"
                    style={{ backgroundColor: value }}
                  />
                )}
                <TextInput
                  value={value ?? ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  placeholder="#7c3aed"
                  placeholderTextColor={placeholderColor}
                  accessibilityLabel={t('network.branding.primaryColor')}
                  className="flex-1 min-h-[40px] text-base text-gray-900 dark:text-white"
                />
              </View>
              {errors.primaryColor && (
                <Text className="mt-1 text-xs text-red-500">
                  {errors.primaryColor.message === 'invalid_hex'
                    ? t('network.branding.invalidHex')
                    : t('common.required')}
                </Text>
              )}
            </View>
          )}
        />

        {/* Accent color */}
        <Controller
          control={control}
          name="accentColor"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="px-4 py-3">
              <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                {t('network.branding.accentColor')}
              </Text>
              <View className="flex-row items-center gap-3">
                {value && HEX_REGEX.test(value) && (
                  <View
                    className="h-8 w-8 rounded-lg border border-gray-200 dark:border-gray-700"
                    style={{ backgroundColor: value }}
                  />
                )}
                <TextInput
                  value={value ?? ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  placeholder="#a855f7"
                  placeholderTextColor={placeholderColor}
                  accessibilityLabel={t('network.branding.accentColor')}
                  className="flex-1 min-h-[40px] text-base text-gray-900 dark:text-white"
                />
              </View>
              {errors.accentColor && (
                <Text className="mt-1 text-xs text-red-500">
                  {errors.accentColor.message === 'invalid_hex'
                    ? t('network.branding.invalidHex')
                    : t('common.required')}
                </Text>
              )}
            </View>
          )}
        />
      </View>

      {/* Subdomain */}
      <View className="mx-4 mb-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        <Controller
          control={control}
          name="customSubdomain"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="px-4 py-3">
              <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                {t('network.branding.subdomain')}
              </Text>
              <TextInput
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="my-company"
                placeholderTextColor={placeholderColor}
                accessibilityLabel={t('network.branding.subdomain')}
                className="min-h-[40px] text-base text-gray-900 dark:text-white"
              />
              {errors.customSubdomain && (
                <Text className="mt-1 text-xs text-red-500">
                  {errors.customSubdomain.message === 'invalid_subdomain'
                    ? t('network.branding.invalidSubdomain')
                    : t('common.required')}
                </Text>
              )}
            </View>
          )}
        />
      </View>

      {/* Toggle switches */}
      <View className="mx-4 mb-6 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        {(
          [
            { name: 'removePoweredBy', labelKey: 'network.branding.removePoweredBy' },
            { name: 'emailBranding', labelKey: 'network.branding.emailBranding' },
            { name: 'voucherBranding', labelKey: 'network.branding.voucherBranding' },
          ] as const
        ).map((field, index, arr) => (
          <Controller
            key={field.name}
            control={control}
            name={field.name}
            render={({ field: { onChange, value } }) => (
              <View
                className={`flex-row items-center justify-between px-4 py-4 ${
                  index < arr.length - 1 ? 'border-b border-gray-100 dark:border-gray-800' : ''
                }`}
              >
                <Text className="text-sm font-medium text-gray-900 dark:text-white">
                  {t(field.labelKey)}
                </Text>
                <Switch
                  value={value as boolean}
                  onValueChange={onChange}
                  trackColor={{ false: '#d1d5db', true: '#7c3aed' }}
                  thumbColor="white"
                  accessibilityLabel={t(field.labelKey)}
                  accessibilityRole="switch"
                />
              </View>
            )}
          />
        ))}
      </View>

      {/* Save button */}
      <View className="mx-4">
        <Pressable
          onPress={() => void onSubmit()}
          disabled={isSaving || !isDirty}
          accessibilityRole="button"
          accessibilityLabel={t('network.branding.save')}
          accessibilityState={{ busy: isSaving, disabled: isSaving || !isDirty }}
          testID="network-branding-save-btn"
          className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
        >
          {isSaving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-base font-semibold text-white">
              {t('network.branding.save')}
            </Text>
          )}
        </Pressable>
      </View>
    </Animated.View>
  );
}
