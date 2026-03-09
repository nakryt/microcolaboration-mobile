import { forwardRef, useImperativeHandle, useState } from 'react';
import { View, Text, Alert, Pressable, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { Input } from '@/components/ui/Input';
import { Step2Schema, type Step2Data } from '../../utils/validation';
import type { StepRef } from './Step1BasicInfo';
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface Step2LocationProps {
  onValidSubmit: (data: Step2Data) => void;
  defaultValues?: Step2Data;
}

const DEFAULT_REGION = {
  latitude: 50.4501,
  longitude: 30.5234,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export const Step2Location = forwardRef<StepRef, Step2LocationProps>(
  ({ onValidSubmit, defaultValues }, ref) => {
    const { t } = useTranslation();
    const [locating, setLocating] = useState(false);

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
        latitude: DEFAULT_REGION.latitude,
        longitude: DEFAULT_REGION.longitude,
      },
    });

    const lat = watch('latitude');
    const lng = watch('longitude');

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

    const handleDetectLocation = async () => {
      setLocating(true);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Немає доступу',
            t('onboarding.step2.locationPermissionDenied'),
          );
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const { latitude, longitude } = position.coords;
        setValue('latitude', latitude);
        setValue('longitude', longitude);

        const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (place) {
          const parts = [place.street, place.streetNumber].filter(Boolean);
          const address = parts.length > 0 ? parts.join(' ') : place.name ?? '';
          setValue('location', address);
          setValue('city', place.city ?? place.region ?? '');
        }
      } catch {
        Alert.alert('Помилка', 'Не вдалося визначити геолокацію');
      } finally {
        setLocating(false);
      }
    };

    const handleMarkerDrag = async (coordinate: { latitude: number; longitude: number }) => {
      setValue('latitude', coordinate.latitude);
      setValue('longitude', coordinate.longitude);

      try {
        const [place] = await Location.reverseGeocodeAsync(coordinate);
        if (place) {
          const parts = [place.street, place.streetNumber].filter(Boolean);
          const address = parts.length > 0 ? parts.join(' ') : place.name ?? '';
          setValue('location', address);
          if (place.city ?? place.region) {
            setValue('city', place.city ?? place.region ?? '');
          }
        }
      } catch {
        // Silently ignore reverse geocode failures on drag
      }
    };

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

        <View className="overflow-hidden rounded-xl">
          <MapView
            className="h-[180px]"
            region={{
              latitude: lat ?? DEFAULT_REGION.latitude,
              longitude: lng ?? DEFAULT_REGION.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            accessibilityLabel="Карта розташування"
          >
            {lat !== undefined && lng !== undefined && (
              <Marker
                coordinate={{ latitude: lat, longitude: lng }}
                draggable
                onDragEnd={(e) => void handleMarkerDrag(e.nativeEvent.coordinate)}
                accessibilityLabel="Маркер розташування"
              />
            )}
          </MapView>
        </View>

        <Controller
          control={control}
          name="location"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Адреса *"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.location?.message}
              placeholder={t('onboarding.step2.searchPlaceholder')}
              accessibilityLabel="Адреса бізнесу"
            />
          )}
        />

        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Місто *"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.city?.message}
              placeholder="Київ"
              accessibilityLabel="Місто"
            />
          )}
        />
      </View>
    );
  },
);

Step2Location.displayName = 'Step2Location';
