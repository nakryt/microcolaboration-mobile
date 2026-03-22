import { Text, View } from 'react-native';
import { cn } from '@/shared/lib/cn';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface MatchScoreBreakdownProps {
  score: number;
  reasons: string[];
}

function getBorderClass(score: number): string {
  if (score >= 70) return 'border-green-500';
  if (score >= 50) return 'border-yellow-500';
  return 'border-red-500';
}

function getTextClass(score: number): string {
  if (score >= 70) return 'text-green-600 dark:text-green-400';
  if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

export function MatchScoreBreakdown({ score, reasons }: MatchScoreBreakdownProps) {
  const { t } = useTranslation();

  return (
    <View testID="section-score-breakdown" className="gap-4">
      {/* Score circle */}
      <View className="items-center">
        <View
          testID="bar-score"
          className={cn(
            'h-24 w-24 items-center justify-center rounded-full border-4',
            getBorderClass(score),
          )}
        >
          <Text className={cn('text-3xl font-black', getTextClass(score))}>{score}</Text>
          <Text className="text-xs text-gray-500 dark:text-gray-400">{t('matches.detail.scoreTitle')}</Text>
        </View>
      </View>

      {/* Reasons list */}
      {reasons.length > 0 && (
        <View className="gap-2">
          <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Чому ви підходите:
          </Text>
          {reasons.map((reason, idx) => (
            <View key={idx} testID={`item-score-${idx}`} className="flex-row items-start gap-2">
              <Text className="text-green-500">✓</Text>
              <Text className="flex-1 text-sm text-gray-600 dark:text-gray-400">{reason}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
