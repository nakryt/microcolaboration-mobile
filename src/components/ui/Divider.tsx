import { View, Text } from 'react-native';
import { cn } from '@/shared/lib/cn';

interface DividerProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  testID?: string;
}

export function Divider({ label, orientation = 'horizontal', className, testID }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <View
        className={cn('w-px self-stretch bg-gray-200 dark:bg-gray-700', className)}
        accessibilityElementsHidden
        testID={testID ?? 'divider-vertical'}
      />
    );
  }

  if (label) {
    return (
      <View
        className={cn('flex-row items-center gap-3', className)}
        testID={testID ?? 'divider-label'}
      >
        <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" accessibilityElementsHidden />
        <Text
          className="text-xs text-gray-400 dark:text-gray-500"
          testID={testID ? `${testID}-text` : 'divider-label-text'}
        >
          {label}
        </Text>
        <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" accessibilityElementsHidden />
      </View>
    );
  }

  return (
    <View
      className={cn('h-px w-full bg-gray-200 dark:bg-gray-700', className)}
      accessibilityElementsHidden
      testID={testID ?? 'divider-horizontal'}
    />
  );
}
