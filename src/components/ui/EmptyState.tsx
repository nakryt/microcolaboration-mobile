import { View, Text } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  testID?: string;
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  className,
  testID,
}: EmptyStateProps) {
  return (
    <View
      className={cn('flex-1 items-center justify-center gap-4 px-8 py-12', className)}
      testID={testID ?? 'empty-state'}
    >
      {icon && (
        <Text className="text-5xl" accessibilityElementsHidden>
          {icon}
        </Text>
      )}
      <Text
        className="text-center text-xl font-bold text-gray-900 dark:text-white"
        testID={testID ? `${testID}-title` : 'empty-state-title'}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          className="text-center text-sm text-gray-500 dark:text-gray-400"
          testID={testID ? `${testID}-subtitle` : 'empty-state-subtitle'}
        >
          {subtitle}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button
          onPress={onAction}
          variant="primary"
          accessibilityLabel={actionLabel}
          className="w-full"
          testID={testID ? `${testID}-action-button` : 'empty-state-action-button'}
        >
          {actionLabel}
        </Button>
      )}
    </View>
  );
}
