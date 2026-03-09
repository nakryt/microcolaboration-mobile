import { act } from '@testing-library/react-native';

// Mock MMKV storage before the module loads
jest.mock('@/shared/lib/storage', () => ({
  mmkvStorage: {
    getItem: jest.fn(() => null),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

import { useOnboardingStore } from '../stores/useOnboardingStore';

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useOnboardingStore', () => {
  beforeEach(() => {
    act(() => {
      useOnboardingStore.getState().reset();
    });
  });

  it('starts at step 1 with all data null', () => {
    const state = useOnboardingStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.step1).toBeNull();
    expect(state.step2).toBeNull();
    expect(state.step7).toBeNull();
  });

  it('setCurrentStep updates currentStep', () => {
    act(() => {
      useOnboardingStore.getState().setCurrentStep(3);
    });
    expect(useOnboardingStore.getState().currentStep).toBe(3);
  });

  it('setStepData stores step1 data', () => {
    const data = { name: 'Кафе', description: 'Опис', categoryId: 'cat-1' };
    act(() => {
      useOnboardingStore.getState().setStepData(1, data);
    });
    expect(useOnboardingStore.getState().step1).toEqual(data);
  });

  it('setStepData stores step7 data', () => {
    const data = { placeId: 'place-abc' };
    act(() => {
      useOnboardingStore.getState().setStepData(7, data);
    });
    expect(useOnboardingStore.getState().step7).toEqual(data);
  });

  it('reset clears all data and returns to step 1', () => {
    act(() => {
      useOnboardingStore.getState().setCurrentStep(5);
      useOnboardingStore.getState().setStepData(1, { name: 'Test' });
    });
    act(() => {
      useOnboardingStore.getState().reset();
    });
    const state = useOnboardingStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.step1).toBeNull();
  });

  it('does not share data across setStepData calls for different steps', () => {
    act(() => {
      useOnboardingStore.getState().setStepData(1, { name: 'Business A' });
      useOnboardingStore.getState().setStepData(2, {
        location: 'вул. Хрещатик 1',
        city: 'Київ',
        latitude: 50.45,
        longitude: 30.52,
      });
    });
    const state = useOnboardingStore.getState();
    expect(state.step1?.name).toBe('Business A');
    expect(state.step2?.city).toBe('Київ');
  });
});
