import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { OnboardingNavButtons } from '@/features/onboarding/components/OnboardingNavButtons';

// ─── Default props ────────────────────────────────────────────────────────────

const defaultProps = {
  onBack: jest.fn(),
  onNext: jest.fn(),
  onFinish: jest.fn(),
  isLastStep: false,
  isLoading: false,
  isBackDisabled: false,
};

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('OnboardingNavButtons', () => {
  describe('container', () => {
    it('renders the nav buttons container with testID "nav-buttons-container"', () => {
      render(<OnboardingNavButtons {...defaultProps} />);
      expect(screen.getByTestId('nav-buttons-container')).toBeTruthy();
    });
  });

  describe('back button', () => {
    it('renders the back button with testID "button-back" when isBackDisabled is false', () => {
      render(<OnboardingNavButtons {...defaultProps} isBackDisabled={false} />);
      expect(screen.getByTestId('button-back')).toBeTruthy();
    });

    it('does not render the back button when isBackDisabled is true', () => {
      render(<OnboardingNavButtons {...defaultProps} isBackDisabled={true} />);
      expect(screen.queryByTestId('button-back')).toBeNull();
    });

    it('calls onBack when the back button is pressed', () => {
      const onBack = jest.fn();
      render(<OnboardingNavButtons {...defaultProps} onBack={onBack} />);
      fireEvent.press(screen.getByTestId('button-back'));
      expect(onBack).toHaveBeenCalledTimes(1);
    });

    it('is disabled when isLoading is true', () => {
      render(<OnboardingNavButtons {...defaultProps} isLoading={true} />);
      const backButton = screen.getByTestId('button-back');
      expect(backButton.props.accessibilityState?.disabled).toBe(true);
    });
  });

  describe('next button (non-last step)', () => {
    it('renders the next button with testID "button-next" when not on the last step', () => {
      render(<OnboardingNavButtons {...defaultProps} isLastStep={false} />);
      expect(screen.getByTestId('button-next')).toBeTruthy();
    });

    it('does not render "button-finish" when not on the last step', () => {
      render(<OnboardingNavButtons {...defaultProps} isLastStep={false} />);
      expect(screen.queryByTestId('button-finish')).toBeNull();
    });

    it('calls onNext when the next button is pressed', () => {
      const onNext = jest.fn();
      render(<OnboardingNavButtons {...defaultProps} onNext={onNext} isLastStep={false} />);
      fireEvent.press(screen.getByTestId('button-next'));
      expect(onNext).toHaveBeenCalledTimes(1);
    });

    it('does not call onFinish when next button is pressed', () => {
      const onFinish = jest.fn();
      render(<OnboardingNavButtons {...defaultProps} onFinish={onFinish} isLastStep={false} />);
      fireEvent.press(screen.getByTestId('button-next'));
      expect(onFinish).not.toHaveBeenCalled();
    });
  });

  describe('finish button (last step)', () => {
    it('renders the finish button with testID "button-finish" on the last step', () => {
      render(<OnboardingNavButtons {...defaultProps} isLastStep={true} />);
      expect(screen.getByTestId('button-finish')).toBeTruthy();
    });

    it('does not render "button-next" on the last step', () => {
      render(<OnboardingNavButtons {...defaultProps} isLastStep={true} />);
      expect(screen.queryByTestId('button-next')).toBeNull();
    });

    it('calls onFinish when the finish button is pressed', () => {
      const onFinish = jest.fn();
      render(<OnboardingNavButtons {...defaultProps} onFinish={onFinish} isLastStep={true} />);
      fireEvent.press(screen.getByTestId('button-finish'));
      expect(onFinish).toHaveBeenCalledTimes(1);
    });

    it('does not call onNext when finish button is pressed', () => {
      const onNext = jest.fn();
      render(<OnboardingNavButtons {...defaultProps} onNext={onNext} isLastStep={true} />);
      fireEvent.press(screen.getByTestId('button-finish'));
      expect(onNext).not.toHaveBeenCalled();
    });

    it('shows loading indicator on finish button when isLoading is true', () => {
      render(<OnboardingNavButtons {...defaultProps} isLastStep={true} isLoading={true} isBackDisabled={true} />);
      // The Button component renders a loading indicator testID = "button-finish-loading-indicator"
      expect(screen.getByTestId('button-finish-loading-indicator')).toBeTruthy();
    });
  });

  describe('loading state', () => {
    it('disables the next button when isLoading is true', () => {
      render(<OnboardingNavButtons {...defaultProps} isLoading={true} />);
      const nextButton = screen.getByTestId('button-next');
      expect(nextButton.props.accessibilityState?.disabled).toBe(true);
    });

    it('disables the finish button when isLoading is true', () => {
      render(<OnboardingNavButtons {...defaultProps} isLastStep={true} isLoading={true} />);
      const finishButton = screen.getByTestId('button-finish');
      expect(finishButton.props.accessibilityState?.disabled).toBe(true);
    });
  });

  describe('first step layout (isBackDisabled=true)', () => {
    it('renders only the next button with full width when on first step', () => {
      render(<OnboardingNavButtons {...defaultProps} isBackDisabled={true} />);
      expect(screen.queryByTestId('button-back')).toBeNull();
      expect(screen.getByTestId('button-next')).toBeTruthy();
    });
  });
});
