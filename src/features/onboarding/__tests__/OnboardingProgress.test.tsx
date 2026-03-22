import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { OnboardingProgress } from '@/features/onboarding/components/OnboardingProgress';
import { ONBOARDING_TOTAL_STEPS } from '@/features/onboarding/constants';

// react-native-reanimated is mocked by jest-expo preset.
// withTiming is a no-op in tests — the bar just gets width 0, which is fine.

describe('OnboardingProgress', () => {
  it('renders the progress container with testID "progress-container"', () => {
    render(<OnboardingProgress currentStep={1} />);
    expect(screen.getByTestId('progress-container')).toBeTruthy();
  });

  it('renders the progress bar track with testID "progress-bar-track"', () => {
    render(<OnboardingProgress currentStep={1} />);
    expect(screen.getByTestId('progress-bar-track')).toBeTruthy();
  });

  it('renders the animated progress bar fill with testID "progress-bar-fill"', () => {
    render(<OnboardingProgress currentStep={1} />);
    expect(screen.getByTestId('progress-bar-fill')).toBeTruthy();
  });

  it(`renders ${ONBOARDING_TOTAL_STEPS} step indicators`, () => {
    render(<OnboardingProgress currentStep={1} />);
    for (let step = 1; step <= ONBOARDING_TOTAL_STEPS; step++) {
      expect(screen.getByTestId(`step-indicator-${step}`)).toBeTruthy();
    }
  });

  it('renders without errors for the first step', () => {
    expect(() => render(<OnboardingProgress currentStep={1} />)).not.toThrow();
  });

  it('renders without errors for the last step', () => {
    expect(() =>
      render(<OnboardingProgress currentStep={ONBOARDING_TOTAL_STEPS} />),
    ).not.toThrow();
  });

  it('renders without errors for a middle step', () => {
    expect(() => render(<OnboardingProgress currentStep={4} />)).not.toThrow();
  });

  it('has correct accessibilityRole "progressbar" on the container', () => {
    render(<OnboardingProgress currentStep={3} />);
    const container = screen.getByTestId('progress-container');
    expect(container.props.accessibilityRole).toBe('progressbar');
  });

  it('sets the accessibilityLabel to reflect current step', () => {
    render(<OnboardingProgress currentStep={2} />);
    const container = screen.getByTestId('progress-container');
    expect(container.props.accessibilityLabel).toContain('2');
    expect(container.props.accessibilityLabel).toContain(String(ONBOARDING_TOTAL_STEPS));
  });
});
