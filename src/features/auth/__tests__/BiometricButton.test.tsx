import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { BiometricButton } from '@/features/auth/components/BiometricButton';

// ─── Mock useBiometric ───────────────────────────────────────────────────────

const mockAuthenticate = jest.fn();
const mockUseBiometric = jest.fn();

jest.mock('@/features/auth/hooks/useBiometric', () => ({
  useBiometric: () => mockUseBiometric(),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

function biometricAvailableAndEnabled(authenticateResult = true) {
  mockUseBiometric.mockReturnValue({
    isAvailable: true,
    isEnabled: true,
    authenticate: mockAuthenticate.mockResolvedValue(authenticateResult),
    toggleBiometric: jest.fn(),
  });
}

function biometricUnavailable() {
  mockUseBiometric.mockReturnValue({
    isAvailable: false,
    isEnabled: false,
    authenticate: mockAuthenticate,
    toggleBiometric: jest.fn(),
  });
}

function biometricAvailableButDisabled() {
  mockUseBiometric.mockReturnValue({
    isAvailable: true,
    isEnabled: false,
    authenticate: mockAuthenticate,
    toggleBiometric: jest.fn(),
  });
}

// ─── Tests ───────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
});

describe('BiometricButton', () => {
  it('renders nothing when biometrics are unavailable', () => {
    biometricUnavailable();
    const { toJSON } = render(<BiometricButton onSuccess={jest.fn()} />);
    expect(toJSON()).toBeNull();
  });

  it('renders nothing when biometrics are available but disabled', () => {
    biometricAvailableButDisabled();
    const { toJSON } = render(<BiometricButton onSuccess={jest.fn()} />);
    expect(toJSON()).toBeNull();
  });

  it('renders the button with testID "button-biometric" when available and enabled', () => {
    biometricAvailableAndEnabled();
    render(<BiometricButton onSuccess={jest.fn()} />);
    expect(screen.getByTestId('button-biometric')).toBeTruthy();
  });

  it('renders the icon with testID "icon-biometric"', () => {
    biometricAvailableAndEnabled();
    render(<BiometricButton onSuccess={jest.fn()} />);
    expect(screen.getByTestId('icon-biometric')).toBeTruthy();
  });

  it('calls authenticate and then onSuccess when authentication succeeds', async () => {
    biometricAvailableAndEnabled(true);
    const onSuccess = jest.fn();
    render(<BiometricButton onSuccess={onSuccess} />);

    fireEvent.press(screen.getByTestId('button-biometric'));

    // Flush the async handlePress
    await Promise.resolve();

    expect(mockAuthenticate).toHaveBeenCalledTimes(1);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('calls authenticate but does not call onSuccess when authentication fails', async () => {
    biometricAvailableAndEnabled(false);
    const onSuccess = jest.fn();
    render(<BiometricButton onSuccess={onSuccess} />);

    fireEvent.press(screen.getByTestId('button-biometric'));

    await Promise.resolve();

    expect(mockAuthenticate).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
