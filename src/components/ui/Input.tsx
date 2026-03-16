import { View, TextInput, Text } from 'react-native';
import type { TextInputProps } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { placeholderColor } from '@/shared/constants/colors';
import { FormError } from './FormError';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  className?: string;
  /** Optional element rendered inside the input on the right side (e.g. eye toggle button). */
  rightElement?: React.ReactNode;
}

export function Input({ label, error, className, rightElement, ...props }: InputProps) {
  return (
    <View className="gap-1.5">
      {label && (
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</Text>
      )}
      <View className="relative">
        <TextInput
          className={cn(
            'h-12 rounded-xl border px-4 text-base text-gray-900 dark:text-white',
            rightElement && 'pr-12',
            error
              ? 'border-red-500 bg-red-50 dark:bg-red-950'
              : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900',
            className,
          )}
          placeholderTextColor={placeholderColor}
          {...props}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={props.accessibilityHint ?? error}
        />
        {rightElement && (
          <View className="absolute right-0 top-0 h-12 w-12 items-center justify-center">
            {rightElement}
          </View>
        )}
      </View>
      <FormError message={error} />
    </View>
  );
}
