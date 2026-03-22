import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';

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
  const { t } = useTranslation();

  return (
    <View testID="nav-buttons-container" className="flex-row gap-3 px-4 pb-4 pt-2">
      {!isBackDisabled && (
        <View className="flex-1">
          <Button
            testID="button-back"
            variant="ghost"
            size="lg"
            onPress={onBack}
            disabled={isBackDisabled || isLoading}
            accessibilityLabel={t('onboarding.nav.prev')}
          >
            {t('onboarding.nav.prev')}
          </Button>
        </View>
      )}

      <View className={isBackDisabled ? 'flex-1' : 'flex-[2]'}>
        <Button
          testID={isLastStep ? 'button-finish' : 'button-next'}
          variant="primary"
          size="lg"
          onPress={isLastStep ? onFinish : onNext}
          loading={isLoading}
          disabled={isLoading}
          accessibilityLabel={isLastStep ? t('onboarding.nav.finish') : t('onboarding.nav.next')}
        >
          {isLastStep ? t('onboarding.nav.finish') : t('onboarding.nav.next')}
        </Button>
      </View>
    </View>
  );
}
