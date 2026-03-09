import { useRef, useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '@/features/onboarding/stores/useOnboardingStore';
import { useCompleteOnboarding } from '@/features/onboarding/queries/useCompleteOnboarding';
import { OnboardingProgress } from '@/features/onboarding/components/OnboardingProgress';
import { OnboardingNavButtons } from '@/features/onboarding/components/OnboardingNavButtons';
import { ONBOARDING_TOTAL_STEPS } from '@/features/onboarding/constants';
import { Step1BasicInfo } from '@/features/onboarding/components/steps/Step1BasicInfo';
import { Step2Location } from '@/features/onboarding/components/steps/Step2Location';
import { Step3BusinessDetails } from '@/features/onboarding/components/steps/Step3BusinessDetails';
import { Step4Social } from '@/features/onboarding/components/steps/Step4Social';
import { Step5Audience } from '@/features/onboarding/components/steps/Step5Audience';
import { Step6Resources } from '@/features/onboarding/components/steps/Step6Resources';
import { Step7Verification } from '@/features/onboarding/components/steps/Step7Verification';
import type { StepRef } from '@/features/onboarding/components/steps/Step1BasicInfo';
import type {
  Step1Data,
  Step2Data,
  Step3Data,
  Step4Data,
  Step5Data,
  Step6Data,
} from '@/features/onboarding/utils/validation';
import { useTranslation } from '@/shared/i18n/useTranslation';



export default function OnboardingWizard() {
  const { t } = useTranslation();
  const router = useRouter();
  const store = useOnboardingStore();
  const { mutateAsync: completeOnboarding, isPending } = useCompleteOnboarding();

  const stepRef = useRef<StepRef>(null);
  const scrollRef = useRef<ScrollView>(null);

  const currentStep = store.currentStep;

  const scrollToTop = useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const handleNext = useCallback(async () => {
    if (!stepRef.current) return;
    const valid = await stepRef.current.submit();
    if (valid) {
      scrollToTop();
    }
  }, [scrollToTop]);

  const handleBack = useCallback(() => {
    if (currentStep > 1) {
      store.setCurrentStep(currentStep - 1);
      scrollToTop();
    }
  }, [currentStep, store, scrollToTop]);

  const handleFinish = useCallback(async () => {
    if (!stepRef.current) return;
    const valid = await stepRef.current.submit();
    if (!valid) return;

    try {
      await completeOnboarding({
        step1: store.step1,
        step2: store.step2,
        step3: store.step3,
        step4: store.step4,
        step5: store.step5,
        step6: store.step6,
        step7: store.step7,
      });
      store.reset();
      router.replace('/(tabs)/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : t('common.error');
      Alert.alert(t('common.error'), `${t('onboarding.completeError')}: ${message}`);
    }
  }, [completeOnboarding, store, router, t]);

  const handleStep7Skip = useCallback(() => {
    void handleFinish();
  }, [handleFinish]);

  const handleStep7Verified = useCallback(() => {
  }, []);

  const advance = useCallback(
    (step: number) => {
      if (step < ONBOARDING_TOTAL_STEPS) {
        store.setCurrentStep(step + 1);
      }
    },
    [store],
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1BasicInfo
            ref={stepRef}
            defaultValues={store.step1 ?? undefined}
            onValidSubmit={(data: Step1Data) => {
              store.setStepData(1, data);
              advance(1);
            }}
          />
        );
      case 2:
        return (
          <Step2Location
            ref={stepRef}
            defaultValues={store.step2 ?? undefined}
            onValidSubmit={(data: Step2Data) => {
              store.setStepData(2, data);
              advance(2);
            }}
          />
        );
      case 3:
        return (
          <Step3BusinessDetails
            ref={stepRef}
            defaultValues={store.step3 ?? undefined}
            onValidSubmit={(data: Step3Data) => {
              store.setStepData(3, data);
              advance(3);
            }}
          />
        );
      case 4:
        return (
          <Step4Social
            ref={stepRef}
            defaultValues={store.step4 ?? undefined}
            onValidSubmit={(data: Step4Data) => {
              store.setStepData(4, data);
              advance(4);
            }}
          />
        );
      case 5:
        return (
          <Step5Audience
            ref={stepRef}
            defaultValues={store.step5 ?? undefined}
            onValidSubmit={(data: Step5Data) => {
              store.setStepData(5, data);
              advance(5);
            }}
          />
        );
      case 6:
        return (
          <Step6Resources
            ref={stepRef}
            defaultValues={store.step6 ?? undefined}
            onValidSubmit={(data: Step6Data) => {
              store.setStepData(6, data);
              advance(6);
            }}
          />
        );
      case 7:
        return (
          <Step7Verification
            ref={stepRef}
            onSkip={handleStep7Skip}
            onVerified={handleStep7Verified}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStep === ONBOARDING_TOTAL_STEPS;

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <View className="py-4">
          <OnboardingProgress currentStep={currentStep} />
        </View>

        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="pb-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>

        <OnboardingNavButtons
          onBack={handleBack}
          onNext={() => void handleNext()}
          onFinish={() => void handleFinish()}
          isLastStep={isLastStep}
          isLoading={isPending}
          isBackDisabled={currentStep === 1}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
