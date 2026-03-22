import { View, TextInput, Text } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { placeholderColor } from '@/shared/constants/colors';
import { FormError } from './FormError';

interface TextAreaProps {
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  label?: string;
  error?: string;
  placeholder?: string;
  maxLength?: number;
  showCharCount?: boolean;
  rows?: number;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

export function TextArea({
  value,
  onChangeText,
  onBlur,
  label,
  error,
  placeholder,
  maxLength,
  showCharCount = false,
  rows = 4,
  disabled = false,
  className,
  accessibilityLabel,
  testID,
}: TextAreaProps) {
  const minHeight = rows * 24;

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
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor}
        maxLength={maxLength}
        multiline
        editable={!disabled}
        textAlignVertical="top"
        style={{ minHeight }}
        testID={testID ? `${testID}-input` : 'textarea-input'}
        className={cn(
          'rounded-xl border px-4 py-3 text-base text-gray-900 dark:text-white',
          error
            ? 'border-red-500 bg-red-50 dark:bg-red-950'
            : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
          disabled && 'opacity-50',
          className,
        )}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={error}
        accessibilityState={{ disabled }}
      />
      <View className="flex-row justify-between">
        <View className="flex-1">
          <FormError message={error} />
        </View>
        {showCharCount && maxLength !== undefined && (
          <Text className="text-xs text-gray-400 dark:text-gray-500">
            {value.length}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
}
