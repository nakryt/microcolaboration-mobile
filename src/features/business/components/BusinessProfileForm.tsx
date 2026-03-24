import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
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
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { localiseCategoryName } from '@/shared/lib/category-translations';
import { useToast } from '@/stores/useToastStore';
import { createBusinessProfileSchema, type BusinessProfileFormData } from '../utils/validation';
import { useUpdateBusiness } from '../queries/useUpdateBusiness';
import { useCategories } from '@/features/onboarding/queries/useCategories';
import type { Business, PriceRange, AudienceSize } from '@/shared/types/business';

// ─── Nominatim geocoding ───────────────────────────────────────────────────

const NOMINATIM_HEADERS = {
  'User-Agent': 'MicroCollab/1.0 (contact@microcollaborations.com)',
  'Accept-Language': 'uk,en',
};

interface NominatimAddress {
  road?: string;
  house_number?: string;
  suburb?: string;
  neighbourhood?: string;
  hamlet?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  municipality?: string;
  country?: string;
}

interface NominatimSearchResult {
  lat: string;
  lon: string;
  address?: NominatimAddress;
}

async function forwardGeocode(
  query: string,
): Promise<{ latitude: number; longitude: number; address: string; city: string; country: string } | null> {
  const params = new URLSearchParams({ q: query, format: 'json', addressdetails: '1', limit: '1', countrycodes: 'ua' });
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    { headers: NOMINATIM_HEADERS },
  );
  if (!res.ok) return null;
  const results = (await res.json()) as NominatimSearchResult[];
  if (!results.length) {
    // retry without country filter
    const params2 = new URLSearchParams({ q: query, format: 'json', addressdetails: '1', limit: '1' });
    const res2 = await fetch(
      `https://nominatim.openstreetmap.org/search?${params2.toString()}`,
      { headers: NOMINATIM_HEADERS },
    );
    if (!res2.ok) return null;
    const results2 = (await res2.json()) as NominatimSearchResult[];
    if (!results2.length) return null;
    const r = results2[0];
    if (!r) return null;
    const a = r.address ?? {};
    return {
      latitude: parseFloat(r.lat),
      longitude: parseFloat(r.lon),
      address: [a.road, a.house_number].filter(Boolean).join(' '),
      city: a.city ?? a.town ?? a.village ?? a.county ?? '',
      country: a.country ?? '',
    };
  }
  const r = results[0];
  if (!r) return null;
  const a = r.address ?? {};
  return {
    latitude: parseFloat(r.lat),
    longitude: parseFloat(r.lon),
    address: [a.road, a.house_number].filter(Boolean).join(' '),
    city: a.city ?? a.town ?? a.village ?? a.county ?? '',
    country: a.country ?? '',
  };
}

// ─── Component ────────────────────────────────────────────────────────────

interface BusinessProfileFormProps {
  business: Business;
  onSuccess: () => void;
  onCancel: () => void;
}

const VALID_PRICE_RANGES: readonly PriceRange[] = ['budget', 'mid', 'premium', 'luxury'];
const VALID_AUDIENCE_SIZES: readonly AudienceSize[] = [
  '1-10',
  '10-50',
  '50-100',
  '100-500',
  '500-1000',
  '1000+',
];

function toFormDefaults(business: Business): BusinessProfileFormData {
  return {
    name: business.name ?? '',
    description: business.description ?? '',
    categoryId: business.categoryId ?? '',
    country: business.country ?? '',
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
  const { t, i18n } = useTranslation();
  const updateMutation = useUpdateBusiness();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { show: showToast } = useToast();

  // CR-B01: schema factory with i18n
  const schema = useMemo(() => createBusinessProfileSchema(t), [t]);

  const [searching, setSearching] = useState(false);
  const addressGeocodingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cityGeocodingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addressGeocodingTimer.current) clearTimeout(addressGeocodingTimer.current);
      if (cityGeocodingTimer.current) clearTimeout(cityGeocodingTimer.current);
    };
  }, []);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BusinessProfileFormData>({
    resolver: zodResolver(schema),
    defaultValues: toFormDefaults(business),
  });

  const handleAddressSearch = async () => {
    const address = watch('location');
    const city = watch('city');
    if (!address?.trim()) return;
    setSearching(true);
    try {
      const query = city ? `${address.trim()}, ${city.trim()}` : address.trim();
      const result = await forwardGeocode(query);
      if (result) {
        setValue('latitude', result.latitude);
        setValue('longitude', result.longitude);
        if (result.city && !city) setValue('city', result.city);
      }
    } catch {
      // Silently ignore
    } finally {
      setSearching(false);
    }
  };

  const handleAddressChange = (text: string, formOnChange: (v: string) => void) => {
    formOnChange(text);
    if (addressGeocodingTimer.current) clearTimeout(addressGeocodingTimer.current);
    if (!text.trim()) return;
    addressGeocodingTimer.current = setTimeout(() => {
      const city = watch('city');
      const query = city ? `${text.trim()}, ${city.trim()}` : text.trim();
      setSearching(true);
      void forwardGeocode(query)
        .then((result) => {
          if (result) {
            setValue('latitude', result.latitude);
            setValue('longitude', result.longitude);
            if (result.city && !city) setValue('city', result.city);
          }
        })
        .catch(() => { /* ignore */ })
        .finally(() => setSearching(false));
    }, 900);
  };

  const handleCityChange = (text: string, formOnChange: (v: string) => void) => {
    formOnChange(text);
    if (cityGeocodingTimer.current) clearTimeout(cityGeocodingTimer.current);
    if (!text.trim()) return;
    cityGeocodingTimer.current = setTimeout(() => {
      void (async () => {
        try {
          const result = await forwardGeocode(text);
          if (result) {
            setValue('latitude', result.latitude);
            setValue('longitude', result.longitude);
          }
        } catch { /* ignore */ }
      })();
    }, 600);
  };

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
      { value: '1-10', label: t('businessProfile.audienceSize.1-10') },
      { value: '10-50', label: t('businessProfile.audienceSize.10-50') },
      { value: '50-100', label: t('businessProfile.audienceSize.50-100') },
      { value: '100-500', label: t('businessProfile.audienceSize.100-500') },
      { value: '500-1000', label: t('businessProfile.audienceSize.500-1000') },
      { value: '1000+', label: t('businessProfile.audienceSize.1000+') },
    ],
    [t],
  );

  const categoryOptions = useMemo<SelectOption[]>(
    () => categories?.map((c) => ({ value: c.id, label: localiseCategoryName(c.name, i18n.language) })) ?? [],
    [categories, i18n.language],
  );

  // CR-B08: remove redundant `as` casts — Zod already narrows the types
  const onSubmit = (data: BusinessProfileFormData) => {
    const payload: Parameters<typeof updateMutation.mutate>[0] = {
      name: data.name,
      description: data.description || undefined,
      categoryId: data.categoryId || undefined,
      country: data.country || undefined,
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

      {/* Country */}
      <Controller
        control={control}
        name="country"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="input-business-country"
            label={`${t('businessProfile.countryLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.country?.message}
            placeholder={t('businessProfile.countryPlaceholder')}
            accessibilityLabel={t('businessProfile.countryLabel')}
          />
        )}
      />

      {/* City */}
      <Controller
        control={control}
        name="city"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="input-business-city"
            label={`${t('businessProfile.cityLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={(text) => handleCityChange(text, onChange)}
            onBlur={onBlur}
            error={errors.city?.message}
            placeholder={t('businessProfile.cityPlaceholder')}
            accessibilityLabel={t('businessProfile.cityLabel')}
          />
        )}
      />

      {/* Address */}
      <Controller
        control={control}
        name="location"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            testID="input-business-location"
            label={`${t('businessProfile.locationLabel')} (${t('common.optional')})`}
            value={value ?? ''}
            onChangeText={(text) => handleAddressChange(text, onChange)}
            onBlur={() => { onBlur(); void handleAddressSearch(); }}
            error={errors.location?.message}
            placeholder={t('businessProfile.locationPlaceholder')}
            accessibilityLabel={t('businessProfile.locationLabel')}
            rightElement={
              searching ? <ActivityIndicator size="small" color={iconColors.primaryLight} /> : undefined
            }
          />
        )}
      />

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
