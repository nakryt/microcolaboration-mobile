import { View } from 'react-native';
import { Button } from '@/components/ui/Button';

interface OnboardingNavButtonsProps {
  onBack: () => void;
  onNext: () => void;
  onFinish: () => void;
  isLastStep: boolean;
  isLoading: boolean;
  isBackDisabled: boolean;
}

export function OnboardingNavButtons({
  onBack,
  onNext,
  onFinish,
  isLastStep,
  isLoading,
  isBackDisabled,
}: OnboardingNavButtonsProps) {
  return (
    <View className="flex-row gap-3 px-4 pb-4 pt-2">
      {!isBackDisabled && (
        <View className="flex-1">
          <Button
            variant="ghost"
            size="lg"
            onPress={onBack}
            disabled={isBackDisabled || isLoading}
            accessibilityLabel="Назад"
          >
            Назад
          </Button>
        </View>
      )}

      <View className={isBackDisabled ? 'flex-1' : 'flex-[2]'}>
        <Button
          variant="primary"
          size="lg"
          onPress={isLastStep ? onFinish : onNext}
          loading={isLoading}
          disabled={isLoading}
          accessibilityLabel={isLastStep ? 'Завершити реєстрацію' : 'Перейти до наступного кроку'}
        >
          {isLastStep ? 'Завершити' : 'Далі'}
        </Button>
      </View>
    </View>
  );
}
