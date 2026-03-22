import { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/shared/lib/cn';
import { ModalHeader } from './ModalHeader';
import { FormError } from './FormError';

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
  testID?: string;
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
  testID,
}: SelectProps) {
  const [open, setOpen] = useState(false);

  const selectedLabel = options.find((o) => o.value === value)?.label;

  function handleSelect(optionValue: string) {
    onValueChange(optionValue);
    setOpen(false);
  }

  return (
    <View className="gap-1.5" testID={testID}>
      {label && (
        <Text
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
          testID={testID ? `${testID}-label` : undefined}
        >
          {label}
        </Text>
      )}

      <Pressable
        onPress={() => !disabled && setOpen(true)}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled, expanded: open }}
        testID={testID ? `${testID}-trigger` : 'select-trigger'}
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

      <FormError message={error} />

      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOpen(false)}
        accessibilityViewIsModal
      >
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
          <ModalHeader title={label ?? placeholder ?? ''} onClose={() => setOpen(false)} />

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
                  testID={testID ? `${testID}-option-${item.value}` : `select-option-${item.value}`}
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
