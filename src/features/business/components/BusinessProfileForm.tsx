import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Select } from '@/components/ui/Select';
import type { SelectOption } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/shared/lib/cn';
import { placeholderColor, iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { geocodeApi } from '@/shared/api/geocode';
import type { PlaceSuggestion } from '@/shared/api/geocode';
import { useToast } from '@/stores/useToastStore';
import { createBusinessProfileSchema, type BusinessProfileFormData } from '../utils/validation';
import { useUpdateBusiness } from '../queries/useUpdateBusiness';
import { useCategories } from '@/features/onboarding/queries/useCategories';
import type { Business, PriceRange, AudienceSize } from '@/shared/types/business';

interface BusinessProfileFormProps {
  business: Business;
  onSuccess: () => void;
  onCancel: () => void;
}

const VALID_PRICE_RANGES: readonly PriceRange[] = ['budget', 'mid', 'premium', 'luxury'];
const VALID_AUDIENCE_SIZES: readonly AudienceSize[] = [
  'micro',
  'small',
  'medium',
  'large',
  'enterprise',
];

function toFormDefaults(business: Business): BusinessProfileFormData {
  return {
    name: business.name ?? '',
    description: business.description ?? '',
    categoryId: business.categoryId ?? '',
    location: business.location ?? '',
    city: business.city ?? '',
    latitude: business.latitude ?? undefined,
    longitude: business.longitude ?? undefined,
    // CR-B07: safe check against known values instead of unsafe `as` cast
    priceRange:
      business.priceRange != null && VALID_PRICE_RANGES.includes(business.priceRange)
        ? business.priceRange
        : '',
    audienceSize:
      business.audienceSize != null && VALID_AUDIENCE_SIZES.includes(business.audienceSize)
        ? business.audienceSize
        : '',
    instagramHandle: business.instagramHandle ?? '',
    instagramFollowers: business.instagramFollowers ?? undefined,
    website: business.website ?? '',
    phone: business.phone ?? '',
  };
}

export function BusinessProfileForm({
  business,
  onSuccess,
  onCancel,
}: BusinessProfileFormProps) {
  const { t } = useTranslation();
  const updateMutation = useUpdateBusiness();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { show: showToast } = useToast();

  // CR-B01: schema factory with i18n
  const schema = useMemo(() => createBusinessProfileSchema(t), [t]);

  const [locationQuery, setLocationQuery] = useState(business.location ?? '');
  const [locationSuggestions, setLocationSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [locationInputFocused, setLocationInputFocused] = useState(false);

  // CR-B05: store timeout ID so it can be cleared on unmount
  const hideSuggestionsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // CR-B05: clear pending timeout on unmount to prevent state updates on unmounted component
  useEffect(() => {
    return () => {
      if (hideSuggestionsTimerRef.current !== null) {
        clearTimeout(hideSuggestionsTimerRef.current);
      }
    };
  }, []);

  const debouncedLocationQuery = useDebounce(locationQuery, 350);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BusinessProfileFormData>({
    resolver: zodResolver(schema),
    defaultValues: toFormDefaults(business),
  });

  // Geocode search effect
  useEffect(() => {
    if (
      !locationInputFocused ||
      debouncedLocationQuery.length < 2 ||
      debouncedLocationQuery === business.location
    ) {
      setLocationSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    let cancelled = false;
    setIsSearchingLocation(true);

    geocodeApi
      .search(debouncedLocationQuery)
      .then((results) => {
        if (!cancelled) {
          setLocationSuggestions(results);
          setShowSuggestions(results.length > 0);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLocationSuggestions([]);
        }
      })
      .finally(() => {
        if (!cancelled) setIsSearchingLocation(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedLocationQuery, locationInputFocused, business.location]);

  const handleSelectLocation = useCallback(
    async (suggestion: PlaceSuggestion) => {
      setShowSuggestions(false);
      setLocationQuery(suggestion.description);

      try {
        const details = await geocodeApi.getDetails(suggestion.placeId);
        setValue('location', details.formattedAddress);
        setValue('city', details.city ?? '');
        setValue('latitude', details.latitude);
        setValue('longitude', details.longitude);
        setLocationQuery(details.formattedAddress);
      } catch {
        setValue('location', suggestion.description);
        setLocationQuery(suggestion.description);
      }
    },
    [setValue],
  );

  // CR-B06: wrap option arrays in useMemo to avoid re-creation on every render
  const priceRangeOptions = useMemo<SelectOption[]>(
    () => [
      { value: 'budget', label: t('businessProfile.priceRange.budget') },
      { value: 'mid', label: t('businessProfile.priceRange.mid') },
      { value: 'premium', label: t('businessProfile.priceRange.premium') },
      { value: 'luxury', label: t('businessProfile.priceRange.luxury') },
    ],
    [t],
  );

  const audienceSizeOptions = useMemo<SelectOption[]>(
    () => [
      { value: 'micro', label: t('businessProfile.audienceSize.micro') },
      { value: 'small', label: t('businessProfile.audienceSize.small') },
      { value: 'medium', label: t('businessProfile.audienceSize.medium') },
      { value: 'large', label: t('businessProfile.audienceSize.large') },
      { value: 'enterprise', label: t('businessProfile.audienceSize.enterprise') },
    ],
    [t],
  );

  const categoryOptions = useMemo<SelectOption[]>(
    () => categories?.map((c) => ({ value: c.id, label: c.name })) ?? [],
    [categories],
  );

  // CR-B08: remove redundant `as` casts — Zod already narrows the types
  const onSubmit = (data: BusinessProfileFormData) => {
    const payload: Parameters<typeof updateMutation.mutate>[0] = {
      name: data.name,
      description: data.description || undefined,
      categoryId: data.categoryId || undefined,
      location: data.location || undefined,
      city: data.city || undefined,
      latitude: data.latitude,
      longitude: data.longitude,
      priceRange: data.priceRange || undefined,
      audienceSize: data.audienceSize || undefined,
      instagramHandle: data.instagramHandle
        ? data.instagramHandle.replace(/^@/, '')
        : undefined,
      instagramFollowers:
        data.instagramFollowers != null && !Number.isNaN(data.instagramFollowers)
          ? data.instagramFollowers
          : undefined,
      website: data.website || undefined,
      phone: data.phone || undefined,
    };

    updateMutation.mutate(payload, {
      onSuccess: () => {
        // CR-B09: show success toast after save
        showToast(t('businessProfile.saveSuccess'), 'success');
        onSuccess();
      },
    });
  };

  return (
    <View testID="form-business-profile" className="gap-5">
      {/* Name */}
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="input-business-name"
            label={`${t('businessProfile.nameLabel')} *`}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
            maxLength={200}
            placeholder={t('businessProfile.namePlaceholder')}
            accessibilityLabel={t('businessProfile.nameLabel')}
          />
        )}
      />

      {/* Description */}
      <Controller
        control={control}
        name="description"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextArea
            testID="input-business-description"
            label={`${t('businessProfile.descriptionLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.description?.message}
            maxLength={2000}
            showCharCount
            rows={5}
            placeholder={t('businessProfile.descriptionPlaceholder')}
            accessibilityLabel={t('businessProfile.descriptionLabel')}
          />
        )}
      />

      {/* Category */}
      <View className="gap-1.5">
        {categoriesLoading ? (
          <Skeleton className="h-12 w-full rounded-xl" />
        ) : (
          <Controller
            control={control}
            name="categoryId"
            render={({ field: { onChange, value } }) => (
              <Select
                label={`${t('businessProfile.categoryLabel')} (${t('common.optional')})`}
                options={categoryOptions}
                value={value ?? null}
                onValueChange={onChange}
                placeholder={t('businessProfile.categoryPlaceholder')}
                error={errors.categoryId?.message}
                accessibilityLabel={t('businessProfile.categoryLabel')}
              />
            )}
          />
        )}
      </View>

      {/* Location
          TODO: Extract this autocomplete input to a LocationSearchInput component in the future.
          It intentionally uses a raw TextInput (not the shared Input) to support the
          suggestions overlay, but should be encapsulated to avoid form complexity. */}
      <View className="gap-1.5">
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('businessProfile.locationLabel')} ({t('common.optional')})
        </Text>
        <View
          className={cn(
            'h-12 flex-row items-center rounded-xl border px-4',
            errors.location
              ? 'border-red-400 bg-gray-50 dark:border-red-500 dark:bg-gray-900'
              : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
          )}
        >
          <TextInput
            value={locationQuery}
            onChangeText={(text) => {
              setLocationQuery(text);
              setValue('location', text);
            }}
            onFocus={() => setLocationInputFocused(true)}
            onBlur={() => {
              setLocationInputFocused(false);
              // CR-B05: store timer ref so we can clear it on unmount
              if (hideSuggestionsTimerRef.current !== null) {
                clearTimeout(hideSuggestionsTimerRef.current);
              }
              hideSuggestionsTimerRef.current = setTimeout(() => {
                setShowSuggestions(false);
                hideSuggestionsTimerRef.current = null;
              }, 200);
            }}
            placeholder={t('businessProfile.locationPlaceholder')}
            placeholderTextColor={placeholderColor}
            accessibilityLabel={t('businessProfile.locationLabel')}
            className="flex-1 text-base text-gray-900 dark:text-white"
          />
          {isSearchingLocation && (
            <ActivityIndicator color={iconColors.primaryLight} size="small" />
          )}
        </View>

        {/* CR-B15: show error message to match the shared Input component style */}
        {errors.location?.message != null && (
          <Text className="text-xs text-red-500">{errors.location.message}</Text>
        )}

        {showSuggestions && locationSuggestions.length > 0 && (
          <View className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            {locationSuggestions.map((item, index) => (
              <Pressable
                key={item.placeId}
                onPress={() => void handleSelectLocation(item)}
                accessibilityRole="button"
                accessibilityLabel={item.description}
                className={cn(
                  'px-4 py-3 active:bg-gray-50 dark:active:bg-gray-800',
                  index < locationSuggestions.length - 1 &&
                    'border-b border-gray-100 dark:border-gray-800',
                )}
              >
                <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                  {item.mainText}
                </Text>
                <Text className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {item.secondaryText}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Price Range */}
      <Controller
        control={control}
        name="priceRange"
        render={({ field: { onChange, value } }) => (
          <Select
            label={`${t('businessProfile.priceRangeLabel')} (${t('common.optional')})`}
            options={priceRangeOptions}
            value={value ?? null}
            onValueChange={onChange}
            placeholder={t('businessProfile.priceRangePlaceholder')}
            error={errors.priceRange?.message}
            accessibilityLabel={t('businessProfile.priceRangeLabel')}
          />
        )}
      />

      {/* Audience Size */}
      <Controller
        control={control}
        name="audienceSize"
        render={({ field: { onChange, value } }) => (
          <Select
            label={`${t('businessProfile.audienceSizeLabel')} (${t('common.optional')})`}
            options={audienceSizeOptions}
            value={value ?? null}
            onValueChange={onChange}
            placeholder={t('businessProfile.audienceLabel')}
            error={errors.audienceSize?.message}
            accessibilityLabel={t('businessProfile.audienceSizeLabel')}
          />
        )}
      />

      {/* Instagram Handle */}
      <Controller
        control={control}
        name="instagramHandle"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={`${t('businessProfile.instagramLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.instagramHandle?.message}
            placeholder={t('businessProfile.instagramPlaceholder')}
            autoCapitalize="none"
            accessibilityLabel={t('businessProfile.instagramLabel')}
          />
        )}
      />

      {/* Instagram Followers */}
      <Controller
        control={control}
        name="instagramFollowers"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={`${t('businessProfile.followersLabel')} (${t('common.optional')})`}
            value={value != null && !Number.isNaN(value) ? String(value) : ''}
            onChangeText={(text) => {
              const num = parseInt(text.replace(/[^0-9]/g, ''), 10);
              onChange(Number.isNaN(num) ? undefined : num);
            }}
            onBlur={onBlur}
            error={errors.instagramFollowers?.message}
            placeholder={t('businessProfile.followersPlaceholder')}
            keyboardType="numeric"
            accessibilityLabel={t('businessProfile.followersLabel')}
          />
        )}
      />

      {/* Website */}
      <Controller
        control={control}
        name="website"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={`${t('businessProfile.websiteLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.website?.message}
            placeholder={t('businessProfile.websitePlaceholder')}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel={t('businessProfile.websiteLabel')}
          />
        )}
      />

      {/* Phone */}
      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={`${t('businessProfile.phoneLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.phone?.message}
            placeholder={t('businessProfile.phonePlaceholder')}
            keyboardType="phone-pad"
            accessibilityLabel={t('businessProfile.phoneLabel')}
          />
        )}
      />

      {/* Error message */}
      {updateMutation.isError && (
        <Text className="text-sm text-red-500">{t('businessProfile.saveError')}</Text>
      )}

      {/* Action buttons */}
      <View className="flex-row gap-3 pb-4">
        <Button
          variant="secondary"
          onPress={onCancel}
          className="flex-1"
          accessibilityLabel={t('businessProfile.cancelButton')}
          testID="button-cancel-profile"
        >
          {t('businessProfile.cancelButton')}
        </Button>
        <Button
          testID="button-save-profile"
          variant="primary"
          onPress={() => void handleSubmit(onSubmit)()}
          loading={updateMutation.isPending}
          className="flex-1"
          accessibilityLabel={t('businessProfile.saveButton')}
        >
          {t('businessProfile.saveButton')}
        </Button>
      </View>
    </View>
  );
}
