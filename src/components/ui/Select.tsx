import { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/shared/lib/cn';
import { useTranslation } from '@/shared/i18n/useTranslation';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  options: SelectOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

export function Select({
  options,
  value,
  onValueChange,
  placeholder,
  label,
  error,
  disabled = false,
  className,
  accessibilityLabel,
}: SelectProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const selectedLabel = options.find((o) => o.value === value)?.label;

  function handleSelect(optionValue: string) {
    onValueChange(optionValue);
    setOpen(false);
  }

  return (
    <View className="gap-1.5">
      {label && (
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</Text>
      )}

      <Pressable
        onPress={() => !disabled && setOpen(true)}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled, expanded: open }}
        className={cn(
          'h-12 flex-row items-center justify-between rounded-xl border px-4',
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
            selectedLabel
              ? 'text-gray-900 dark:text-white'
              : 'text-gray-400 dark:text-gray-500',
          )}
        >
          {selectedLabel ?? placeholder ?? ''}
        </Text>
        <Text className="text-gray-400 dark:text-gray-500">▾</Text>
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
              {label ?? placeholder ?? ''}
            </Text>
            <Pressable
              onPress={() => setOpen(false)}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              className="h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
            >
              <Text className="text-base font-medium text-gray-700 dark:text-gray-300">×</Text>
            </Pressable>
          </View>

          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => {
              const isSelected = item.value === value;
              return (
                <Pressable
                  onPress={() => handleSelect(item.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  className="flex-row items-center justify-between border-b border-gray-100 px-4 py-3.5 active:bg-gray-50 dark:border-gray-800 dark:active:bg-gray-900"
                >
                  <Text className="text-base text-gray-900 dark:text-white">{item.label}</Text>
                  {isSelected && (
                    <Text className="font-bold text-indigo-500">✓</Text>
                  )}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
