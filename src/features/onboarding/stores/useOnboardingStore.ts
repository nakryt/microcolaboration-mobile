import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import type {
  Step1Data,
  Step2Data,
  Step3Data,
  Step4Data,
  Step5Data,
  Step6Data,
  Step7Data,
} from '../utils/validation';

export type { Step1Data, Step2Data, Step3Data, Step4Data, Step5Data, Step6Data, Step7Data };

interface OnboardingDraft {
  currentStep: number;
  step1: Step1Data | null;
  step2: Step2Data | null;
  step3: Step3Data | null;
  step4: Step4Data | null;
  step5: Step5Data | null;
  step6: Step6Data | null;
  step7: Step7Data | null;
}

type StepDataMap = {
  1: Step1Data;
  2: Step2Data;
  3: Step3Data;
  4: Step4Data;
  5: Step5Data;
  6: Step6Data;
  7: Step7Data;
};

interface OnboardingActions {
  setCurrentStep: (step: number) => void;
  setStepData: <K extends keyof StepDataMap>(step: K, data: StepDataMap[K]) => void;
  reset: () => void;
}

type OnboardingStore = OnboardingDraft & OnboardingActions;

const initialDraft: OnboardingDraft = {
  currentStep: 1,
  step1: null,
  step2: null,
  step3: null,
  step4: null,
  step5: null,
  step6: null,
  step7: null,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      ...initialDraft,
      setCurrentStep: (step) => set({ currentStep: step }),
      setStepData: (step, data) =>
        set({ [`step${step}`]: data } as Partial<OnboardingDraft>),
      reset: () => set(initialDraft),
    }),
    {
      name: 'onboarding-draft',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
