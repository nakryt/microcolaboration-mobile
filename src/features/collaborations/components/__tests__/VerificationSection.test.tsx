import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { VerificationSection } from '../VerificationSection';
import type { VerificationStatus } from '../VerificationSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('@/components/ui/Button', () => ({
  Button: ({
    children,
    onPress,
    testID,
    loading,
  }: {
    children: React.ReactNode;
    onPress?: () => void;
    testID?: string;
    loading?: boolean;
  }) => {
    const { Pressable } = jest.requireActual('react-native');
    return (
      <Pressable testID={testID} onPress={onPress} disabled={loading}>
        {children}
      </Pressable>
    );
  },
}));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('VerificationSection', () => {
  const onVerify = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── Rendering ───────────────────────────────────────────────────────────

  describe('rendering', () => {
    it('renders without crashing', () => {
      const { getByTestId } = render(
        <VerificationSection status="unverified" onVerify={onVerify} />,
      );
      expect(getByTestId('section-verification')).toBeTruthy();
    });

    it('renders verification status text', () => {
      const { getByTestId } = render(
        <VerificationSection status="unverified" onVerify={onVerify} />,
      );
      expect(getByTestId('text-verification-status')).toBeTruthy();
    });

    it('shows unverified status label', () => {
      const { getByTestId } = render(
        <VerificationSection status="unverified" onVerify={onVerify} />,
      );
      expect(getByTestId('text-verification-status').props.children).toBe(
        'verification.status.unverified',
      );
    });

    it('shows pending status label', () => {
      const { getByTestId } = render(
        <VerificationSection status="pending" onVerify={onVerify} />,
      );
      expect(getByTestId('text-verification-status').props.children).toBe(
        'verification.status.pending',
      );
    });

    it('shows verified status label', () => {
      const { getByTestId } = render(
        <VerificationSection status="verified" onVerify={onVerify} />,
      );
      expect(getByTestId('text-verification-status').props.children).toBe(
        'verification.status.verified',
      );
    });

    it('shows rejected status label', () => {
      const { getByTestId } = render(
        <VerificationSection status="rejected" onVerify={onVerify} />,
      );
      expect(getByTestId('text-verification-status').props.children).toBe(
        'verification.status.rejected',
      );
    });
  });

  // ─── Verify button visibility ─────────────────────────────────────────────

  describe('verify button visibility', () => {
    const statusesWithButton: VerificationStatus[] = ['unverified', 'rejected'];
    const statusesWithoutButton: VerificationStatus[] = ['pending', 'verified'];

    statusesWithButton.forEach((status) => {
      it(`renders verify button when status is "${status}"`, () => {
        const { getByTestId } = render(
          <VerificationSection status={status} onVerify={onVerify} />,
        );
        expect(getByTestId('button-verify')).toBeTruthy();
      });
    });

    statusesWithoutButton.forEach((status) => {
      it(`does not render verify button when status is "${status}"`, () => {
        const { queryByTestId } = render(
          <VerificationSection status={status} onVerify={onVerify} />,
        );
        expect(queryByTestId('button-verify')).toBeNull();
      });
    });
  });

  // ─── Interaction ─────────────────────────────────────────────────────────

  describe('interaction', () => {
    it('calls onVerify when verify button is pressed', () => {
      const { getByTestId } = render(
        <VerificationSection status="unverified" onVerify={onVerify} />,
      );
      fireEvent.press(getByTestId('button-verify'));
      expect(onVerify).toHaveBeenCalledTimes(1);
    });

    it('calls onVerify when verify button is pressed in rejected state', () => {
      const { getByTestId } = render(
        <VerificationSection status="rejected" onVerify={onVerify} />,
      );
      fireEvent.press(getByTestId('button-verify'));
      expect(onVerify).toHaveBeenCalledTimes(1);
    });
  });

  // ─── Loading state ────────────────────────────────────────────────────────

  describe('loading state', () => {
    it('disables verify button when isLoading is true', () => {
      const { getByTestId } = render(
        <VerificationSection status="unverified" onVerify={onVerify} isLoading />,
      );
      expect(getByTestId('button-verify').props.disabled).toBe(true);
    });

    it('enables verify button when isLoading is false (default)', () => {
      const { getByTestId } = render(
        <VerificationSection status="unverified" onVerify={onVerify} />,
      );
      expect(getByTestId('button-verify').props.disabled).toBeFalsy();
    });
  });
});
