import { View, Text, Pressable } from 'react-native';
import { cn } from '@/shared/lib/cn';

interface CheckboxProps {
  value: boolean;
  onValueChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

export function Checkbox({
  value,
  onValueChange,
  label,
  disabled = false,
  className,
  accessibilityLabel,
  testID,
}: CheckboxProps) {
  return (
    <Pressable
      onPress={() => !disabled && onValueChange(!value)}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: value, disabled }}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      testID={testID}
      className={cn('flex-row items-center gap-3', disabled && 'opacity-50', className)}
    >
      <View
        className={cn(
          'h-6 w-6 items-center justify-center rounded-md border-2',
          value
            ? 'border-blue-500 bg-blue-500'
            : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900',
        )}
      >
        {value && (
          <Text className="text-xs font-bold text-white leading-none">✓</Text>
        )}
      </View>
      {label && (
        <Text className="flex-1 text-base text-gray-900 dark:text-white">{label}</Text>
      )}
    </Pressable>
  );
}
