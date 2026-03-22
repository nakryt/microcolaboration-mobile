import React, { useCallback, useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';

interface PeriodSelectorProps {
  value: 30 | 90;
  onChange: (value: 30 | 90) => void;
}

const PERIODS = [30, 90] as const;

export const PeriodSelector = React.memo(function PeriodSelector({
  value,
  onChange,
}: PeriodSelectorProps) {
  const { t } = useTranslation();

  const handlePress30 = useCallback(() => onChange(30), [onChange]);
  const handlePress90 = useCallback(() => onChange(90), [onChange]);
  const handlers = { 30: handlePress30, 90: handlePress90 };

  // CR-AN10: memoize labels
  const labels = useMemo<Record<30 | 90, string>>(
    () => ({
      30: t('analytics.period30'),
      90: t('analytics.period90'),
    }),
    [t],
  );

  return (
    <View className="flex-row gap-2 px-4 py-3">
      {PERIODS.map((period) => {
        const isActive = value === period;
        return (
          <Pressable
            key={period}
            testID={`button-period-${period}`}
            onPress={handlers[period]}
            accessibilityRole="button"
            accessibilityLabel={labels[period]}
            accessibilityState={{ selected: isActive }}
            style={isActive ? { backgroundColor: tabColors.active } : undefined}
            className={[
              'min-h-[48px] items-center justify-center rounded-full px-5',
              isActive ? '' : 'bg-gray-200 dark:bg-gray-800',
            ].join(' ')}
          >
            <Text
              className={[
                'text-sm font-semibold',
                isActive
                  ? 'text-white'
                  : 'text-gray-700 dark:text-gray-300',
              ].join(' ')}
            >
              {labels[period]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});
