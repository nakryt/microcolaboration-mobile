import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { View, Text, Alert, Pressable, ActivityIndicator, Image } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Location from 'expo-location';
import { Input } from '@/components/ui/Input';
import { Step2Schema, type Step2Data } from '../../utils/validation';
import type { StepRef } from './Step1BasicInfo';
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '';

interface Step2LocationProps {
  onValidSubmit: (data: Step2Data) => void;
  defaultValues?: Step2Data;
}

const DEFAULT_REGION = {
  latitude: 50.4501,
  longitude: 30.5234,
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

interface NominatimReverseResult {
  display_name?: string;
  address?: NominatimAddress;
}

interface NominatimSearchResult {
  display_name: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
}

const NOMINATIM_HEADERS = {
  'User-Agent': 'MicroCollab/1.0 (contact@microcollaborations.com)',
  'Accept-Language': 'uk,en',
};

async function reverseGeocode(latitude: number, longitude: number): Promise<{ address: string; city: string }> {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
    { headers: NOMINATIM_HEADERS },
  );
  if (!res.ok) throw new Error('Reverse geocoding failed');
  const data = (await res.json()) as NominatimReverseResult;
  const a = data.address ?? {};
  const roadParts = [a.road, a.house_number].filter(Boolean);
  const street = roadParts.length > 0
    ? roadParts.join(' ')
    : (a.suburb ?? a.neighbourhood ?? a.hamlet ?? '');
  const city = a.city ?? a.town ?? a.village ?? a.municipality ?? a.county ?? '';
  const country = a.country ?? '';
  return { address: street, city, country };
}

async function forwardGeocode(query: string): Promise<{ latitude: number; longitude: number; address: string; city: string } | null> {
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
  const a = r.address ?? {};
  return {
    latitude: parseFloat(r.lat),
    longitude: parseFloat(r.lon),
    address: [a.road, a.house_number].filter(Boolean).join(' '),
    city: a.city ?? a.town ?? a.village ?? a.county ?? '',
    country: a.country ?? '',
  };
}

export const Step2Location = forwardRef<StepRef, Step2LocationProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t } = useTranslation();
    const [locating, setLocating] = useState(false);
    const [searching, setSearching] = useState(false);
    const [mapLoading, setMapLoading] = useState(true);
    const addressGeocodingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const cityGeocodingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const {
      control,
      handleSubmit,
      setValue,
      watch,
      formState: { errors },
    } = useForm<Step2Data>({
      resolver: zodResolver(Step2Schema),
      defaultValues: defaultValues ?? {
        location: '',
        city: '',
        country: '',
        latitude: DEFAULT_REGION.latitude,
        longitude: DEFAULT_REGION.longitude,
      },
    });

    const lat = watch('latitude');
    const lng = watch('longitude');

    // On mount: request permission + get current location → fill map + address fields
    useEffect(() => {
      if (defaultValues?.latitude && defaultValues?.longitude) return;
      void (async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') return;
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          const { latitude, longitude } = pos.coords;
          setValue('latitude', latitude);
          setValue('longitude', longitude);
          const geo = await reverseGeocode(latitude, longitude);
          if (geo.address) setValue('location', geo.address);
          if (geo.city) setValue('city', geo.city);
          if (geo.country) setValue('country', geo.country);
        } catch { /* ignore */ }
      })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useImperativeHandle(ref, () => ({
      submit: () =>
        new Promise<boolean>((resolve) => {
          void handleSubmit(
            (data) => { onValidSubmit(data); resolve(true); },
            () => resolve(false),
          )();
        }),
    }), [handleSubmit, onValidSubmit]);

    const handleDetectLocation = async () => {
      setLocating(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Немає доступу', t('onboarding.step2.locationPermissionDenied'));
          return;
        }
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const { latitude, longitude } = position.coords;
        setValue('latitude', latitude);
        setValue('longitude', longitude);

        const result = await reverseGeocode(latitude, longitude);
        setValue('location', result.address);
        if (result.city) setValue('city', result.city);
        if (result.country) setValue('country', result.country);
      } catch {
        Alert.alert('Помилка', 'Не вдалося визначити геолокацію');
      } finally {
        setLocating(false);
      }
    };

    const handleAddressSearch = async () => {
      const address = watch('location');
      const city = watch('city');
      if (!address.trim()) return;
      setSearching(true);
      try {
        const query = city ? `${address.trim()}, ${city.trim()}` : address.trim();
        const result = await forwardGeocode(query);
        if (result) {
          setValue('latitude', result.latitude);
          setValue('longitude', result.longitude);
          if (result.city && !city) setValue('city', result.city);
        } else {
          Alert.alert('Не знайдено', 'Адресу не вдалося знайти. Спробуйте точніше.');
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

    // Reset map loading state whenever coordinates change (new image request)
    useEffect(() => { setMapLoading(true); }, [lat, lng]);

    const mapUrl = MAPBOX_TOKEN
      ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+e53935(${lng ?? DEFAULT_REGION.longitude},${lat ?? DEFAULT_REGION.latitude})/${lng ?? DEFAULT_REGION.longitude},${lat ?? DEFAULT_REGION.latitude},14/600x200@2x?access_token=${MAPBOX_TOKEN}`
      : null;

    return (
      <View className="gap-5 px-4">
        <View>
          <Text className="mb-1 text-2xl font-bold text-gray-900 dark:text-white">
            {t('onboarding.step2.title')}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400">
            {t('onboarding.step2.subtitle')}
          </Text>
        </View>

        <Pressable
          onPress={() => void handleDetectLocation()}
          accessibilityRole="button"
          accessibilityLabel={t('onboarding.step2.useMyLocation')}
          accessibilityState={{ busy: locating }}
          testID="button-detect-location"
          className="flex-row items-center justify-center gap-2 rounded-xl border border-blue-500 bg-blue-50 py-3 dark:bg-blue-950"
        >
          {locating ? (
            <ActivityIndicator color={iconColors.primaryLight} size="small" />
          ) : (
            <Text className="text-base font-semibold text-blue-600 dark:text-blue-400">
              📍 {t('onboarding.step2.useMyLocation')}
            </Text>
          )}
        </Pressable>

        {mapUrl ? (
          <View className="overflow-hidden rounded-xl">
            <Image
              key={mapUrl}
              source={{ uri: mapUrl }}
              className="h-[180px] w-full"
              resizeMode="cover"
              accessibilityLabel="Карта розташування"
              onLoadStart={() => setMapLoading(true)}
              onLoadEnd={() => setMapLoading(false)}
              onError={() => setMapLoading(false)}
            />
            {(mapLoading || searching || locating) && (
              <View className="absolute inset-0 items-center justify-center bg-gray-900/40">
                <ActivityIndicator size="large" color="#ffffff" />
              </View>
            )}
          </View>
        ) : (
          <View className="h-[180px] items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              {t('onboarding.step2.mapUnavailable')}
            </Text>
          </View>
        )}

        <Controller
          control={control}
          name="country"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t('onboarding.step2.countryLabel')}
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.country?.message}
              placeholder={t('onboarding.step2.countryPlaceholder')}
              accessibilityLabel={t('onboarding.step2.countryLabel')}
              testID="input-country"
            />
          )}
        />

        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t('onboarding.step2.cityLabel')}
              value={value}
              onChangeText={(text) => handleCityChange(text, onChange)}
              onBlur={onBlur}
              error={errors.city?.message}
              placeholder={t('onboarding.step2.cityPlaceholder')}
              accessibilityLabel={t('onboarding.step2.cityLabel')}
              testID="input-city"
            />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Адреса *"
              value={value}
              onChangeText={(text) => handleAddressChange(text, onChange)}
              onBlur={() => { onBlur(); void handleAddressSearch(); }}
              error={errors.location?.message}
              placeholder={t('onboarding.step2.searchPlaceholder')}
              accessibilityLabel="Адреса бізнесу"
              testID="input-location"
              rightElement={
                searching ? <ActivityIndicator size="small" color={iconColors.primaryLight} /> : undefined
              }
            />
          )}
        />
      </View>
    );
  },
);

Step2Location.displayName = 'Step2Location';
