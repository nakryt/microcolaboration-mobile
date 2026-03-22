import { View, Text } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { useTranslation } from '@/shared/i18n/useTranslation';

export type StatusType = 'active' | 'pending' | 'completed' | 'cancelled' | 'expired';

const STATUS_CLASSES: Record<StatusType, { container: string; text: string }> = {
  active: {
    container: 'bg-green-100 dark:bg-green-900',
    text: 'text-green-700 dark:text-green-300',
  },
  pending: {
    container: 'bg-amber-100 dark:bg-amber-900',
    text: 'text-amber-700 dark:text-amber-300',
  },
  completed: {
    container: 'bg-blue-100 dark:bg-blue-900',
    text: 'text-blue-700 dark:text-blue-300',
  },
  cancelled: {
    container: 'bg-red-100 dark:bg-red-900',
    text: 'text-red-700 dark:text-red-300',
  },
  expired: {
    container: 'bg-gray-100 dark:bg-gray-800',
    text: 'text-gray-700 dark:text-gray-300',
  },
};

type StatusI18nKey =
  | 'status.active'
  | 'status.pending'
  | 'status.completed'
  | 'status.cancelled'
  | 'status.expired'
  | 'common.noData';

const STATUS_I18N_KEYS: Record<StatusType, StatusI18nKey> = {
  active: 'status.active',
  pending: 'status.pending',
  completed: 'status.completed',
  cancelled: 'status.cancelled',
  expired: 'status.expired',
};

const FALLBACK_CLASSES = {
  container: 'bg-gray-100 dark:bg-gray-800',
  text: 'text-gray-600 dark:text-gray-400',
};

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
  testID?: string;
}

export function StatusBadge({ status, className, testID }: StatusBadgeProps) {
  const { t } = useTranslation();
  const classes = STATUS_CLASSES[status] ?? FALLBACK_CLASSES;
  const labelKey: StatusI18nKey = STATUS_I18N_KEYS[status] ?? 'common.noData';

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={t(labelKey)}
      className={cn(
        'items-center justify-center rounded-full px-2 py-0.5',
        classes.container,
        className,
      )}
      testID={testID ?? `status-badge-${status}`}
    >
      <Text
        className={cn('text-xs font-medium', classes.text)}
        testID={testID ? `${testID}-text` : `status-badge-${status}-text`}
      >
        {t(labelKey)}
      </Text>
    </View>
  );
}
