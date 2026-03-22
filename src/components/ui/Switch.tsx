import { View, Text, Switch as RNSwitch, useColorScheme } from 'react-native';
import { cn } from '@/shared/lib/cn';

interface SwitchProps {
  value: boolean;
  onValueChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

export function Switch({
  value,
  onValueChange,
  label,
  disabled = false,
  className,
  accessibilityLabel,
  testID,
}: SwitchProps) {
  const colorScheme = useColorScheme();
  const trackFalse = colorScheme === 'dark' ? '#4b5563' : '#d1d5db';
  const trackTrue = colorScheme === 'dark' ? '#60a5fa' : '#3b82f6';
  const thumbColor = '#ffffff';

  return (
    <View className={cn('flex-row items-center justify-between gap-3', className)} testID={testID}>
      {label && (
        <Text
          className="flex-1 text-base text-gray-900 dark:text-white"
          testID={testID ? `${testID}-label` : undefined}
        >
          {label}
        </Text>
      )}
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: trackFalse, true: trackTrue }}
        thumbColor={thumbColor}
        ios_backgroundColor={trackFalse}
        accessibilityRole="switch"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ checked: value, disabled }}
        testID={testID ? `${testID}-switch` : undefined}
      />
    </View>
  );
}
