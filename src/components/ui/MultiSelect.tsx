import { View, Text, Pressable } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { FormError } from './FormError';

export interface MultiSelectOption {
  label: string;
  value: string;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onValueChange: (values: string[]) => void;
  label?: string;
  error?: string;
  maxSelection?: number;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

export function MultiSelect({
  options,
  value,
  onValueChange,
  label,
  error,
  maxSelection,
  disabled = false,
  className,
  accessibilityLabel,
  testID,
}: MultiSelectProps) {
  function handleToggle(optionValue: string) {
    const isSelected = value.includes(optionValue);
    if (isSelected) {
      onValueChange(value.filter((v) => v !== optionValue));
    } else {
      if (maxSelection !== undefined && value.length >= maxSelection) return;
      onValueChange([...value, optionValue]);
    }
  }

  return (
    <View className={cn('gap-1.5', className)} testID={testID}>
      {label && (
        <Text
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
          testID={testID ? `${testID}-label` : undefined}
        >
          {label}
        </Text>
      )}
      <View
        accessible={true}
        accessibilityLabel={accessibilityLabel ?? label}
        className="flex-row flex-wrap gap-2"
        testID={testID ? `${testID}-options` : undefined}
      >
        {options.map((option) => {
          const isSelected = value.includes(option.value);
          const isMaxReached =
            maxSelection !== undefined && value.length >= maxSelection && !isSelected;
          const isDisabled = disabled || isMaxReached;

          return (
            <Pressable
              key={option.value}
              onPress={() => !isDisabled && handleToggle(option.value)}
              accessibilityRole="checkbox"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: isSelected, disabled: isDisabled }}
              testID={testID ? `${testID}-option-${option.value}` : `multiselect-option-${option.value}`}
              className={cn(
                'rounded-full border px-3 py-1.5',
                isSelected
                  ? 'border-blue-500 bg-blue-500'
                  : 'border-gray-300 bg-transparent dark:border-gray-600',
                isDisabled && !isSelected && 'opacity-40',
              )}
            >
              <Text
                className={cn(
                  'text-sm font-medium',
                  isSelected
                    ? 'text-white'
                    : 'text-gray-700 dark:text-gray-300',
                )}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <FormError message={error} />
    </View>
  );
}
