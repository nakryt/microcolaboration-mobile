import { View, Text } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface ErrorStateProps {
  /**
   * User-facing error message. Must be a translated, user-safe string.
   * Do NOT pass raw error.message from API responses — map to an i18n key first.
   */
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  testID?: string;
}

export function ErrorState({ message, onRetry, retryLabel, className, testID }: ErrorStateProps) {
  const { t } = useTranslation();
  const safeMessage = message ? message.slice(0, 300) : t('common.loadError');

  return (
    <View
      className={cn('flex-1 items-center justify-center gap-4 px-8 py-12', className)}
      testID={testID ?? 'error-state'}
    >
      <Text className="text-5xl" accessibilityElementsHidden>
        ⚠️
      </Text>
      <Text
        className="text-center text-base text-gray-700 dark:text-gray-300"
        testID={testID ? `${testID}-message` : 'error-state-message'}
      >
        {safeMessage}
      </Text>
      {onRetry && (
        <Button
          onPress={onRetry}
          variant="outline"
          accessibilityLabel={retryLabel ?? t('common.retry')}
          testID={testID ? `${testID}-retry-button` : 'error-state-retry-button'}
        >
          {retryLabel ?? t('common.retry')}
        </Button>
      )}
    </View>
  );
}
