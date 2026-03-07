import { useState } from 'react';
import { View, Text, Pressable, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/shared/lib/cn';
import { placeholderColor } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { Button } from './Button';

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatDate(date: Date): string {
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function normalizeDate(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function DatePicker({
  value,
  onChange,
  label,
  placeholder,
  error,
  minimumDate,
  maximumDate,
  disabled = false,
  className,
  accessibilityLabel,
}: DatePickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // SEC-P1-03: initialize as empty strings — handleOpen seeds from value
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  function handleOpen() {
    if (disabled) return;
    setDay(value ? pad(value.getDate()) : '');
    setMonth(value ? pad(value.getMonth() + 1) : '');
    setYear(value ? String(value.getFullYear()) : '');
    setLocalError(null);
    setOpen(true);
  }

  function handleConfirm() {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (
      Number.isNaN(d) || Number.isNaN(m) || Number.isNaN(y) ||
      d < 1 || d > 31 || m < 1 || m > 12 || y < 1900 || y > 2100
    ) {
      setLocalError(t('datePicker.invalidDate'));
      return;
    }

    const date = new Date(y, m - 1, d);
    if (date.getDate() !== d || date.getMonth() !== m - 1 || date.getFullYear() !== y) {
      setLocalError(t('datePicker.invalidDate'));
      return;
    }

    // CR-UI08: normalize to strip time component before comparing
    if (minimumDate && date < normalizeDate(minimumDate)) {
      setLocalError(t('datePicker.tooEarly'));
      return;
    }
    if (maximumDate && date > normalizeDate(maximumDate)) {
      setLocalError(t('datePicker.tooLate'));
      return;
    }

    onChange(date);
    setOpen(false);
  }

  const inputClass =
    'h-12 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-center text-base text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white';

  return (
    <View className="gap-1.5">
      {label && (
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</Text>
      )}

      <Pressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        className={cn(
          'h-12 flex-row items-center rounded-xl border px-4',
          error
            ? 'border-red-500 bg-red-50 dark:bg-red-950'
            : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
          disabled && 'opacity-50',
          className,
        )}
      >
        <Text
          className={cn(
            'flex-1 text-base',
            value ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500',
          )}
        >
          {value ? formatDate(value) : (placeholder ?? 'DD.MM.YYYY')}
        </Text>
        <Text className="text-gray-400">📅</Text>
      </Pressable>

      {error && <Text className="text-sm text-red-500">{error}</Text>}

      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOpen(false)}
        accessibilityViewIsModal
      >
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
          <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <Text className="text-lg font-semibold text-gray-900 dark:text-white">
              {label ?? t('datePicker.selectDate')}
            </Text>
            <Pressable
              onPress={() => setOpen(false)}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              className="h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
            >
              <Text className="text-lg font-medium text-gray-700 dark:text-gray-300">×</Text>
            </Pressable>
          </View>

          <View className="flex-1 px-4 py-6 gap-4">
            <View className="flex-row gap-3">
              <View className="flex-1 gap-1">
                <Text className="text-center text-xs text-gray-500 dark:text-gray-400">DD</Text>
                <TextInput
                  value={day}
                  onChangeText={(v) => setDay(v.replace(/\D/g, '').slice(0, 2))}
                  placeholder="DD"
                  placeholderTextColor={placeholderColor}
                  keyboardType="number-pad"
                  maxLength={2}
                  className={inputClass}
                  accessibilityLabel={t('datePicker.day')}
                />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-center text-xs text-gray-500 dark:text-gray-400">MM</Text>
                <TextInput
                  value={month}
                  onChangeText={(v) => setMonth(v.replace(/\D/g, '').slice(0, 2))}
                  placeholder="MM"
                  placeholderTextColor={placeholderColor}
                  keyboardType="number-pad"
                  maxLength={2}
                  className={inputClass}
                  accessibilityLabel={t('datePicker.month')}
                />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-center text-xs text-gray-500 dark:text-gray-400">YYYY</Text>
                <TextInput
                  value={year}
                  onChangeText={(v) => setYear(v.replace(/\D/g, '').slice(0, 4))}
                  placeholder="YYYY"
                  placeholderTextColor={placeholderColor}
                  keyboardType="number-pad"
                  maxLength={4}
                  className={inputClass}
                  accessibilityLabel={t('datePicker.year')}
                />
              </View>
            </View>

            {localError && (
              <Text className="text-sm text-red-500">{localError}</Text>
            )}

            <Button onPress={handleConfirm} variant="primary">
              {t('datePicker.confirm')}
            </Button>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
