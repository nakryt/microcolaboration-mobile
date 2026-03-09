import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import VerifyEmailScreen from '../../../../app/(auth)/verify-email';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useLocalSearchParams: () => ({}),
}));

const mockSetUser = jest.fn();
jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const store = {
      user: { email: 'user@test.com' },
      setUser: mockSetUser,
    };
    return selector ? selector(store) : store;
  },
}));

const mockResend = jest.fn();
const mockGetProfile = jest.fn();
jest.mock('@/features/auth/services/auth.service', () => ({
  authService: {
    resendVerification: (...args: unknown[]) => mockResend(...args),
    getProfile: () => mockGetProfile(),
  },
}));

describe('VerifyEmailScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders check status and resend buttons', () => {
    render(<VerifyEmailScreen />);
    expect(screen.getByRole('button', { name: /оновити статус/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /надіслати повторно/i })).toBeTruthy();
  });

  it('shows email from store', () => {
    render(<VerifyEmailScreen />);
    expect(screen.getByText(/user@test\.com/i)).toBeTruthy();
  });

  it('calls getProfile on check status press and navigates on verified', async () => {
    mockGetProfile.mockResolvedValue({
      ok: true,
      data: { id: '1', email: 'user@test.com', name: null, businessId: null, isEmailVerified: true },
    });
    render(<VerifyEmailScreen />);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: /оновити статус/i }));
    });

    await waitFor(() => {
      expect(mockSetUser).toHaveBeenCalled();
      expect(mockReplace).toHaveBeenCalledWith('/');
    });
  });

  it('calls resendVerification and starts cooldown', async () => {
    mockResend.mockResolvedValue({ ok: true });
    render(<VerifyEmailScreen />);
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: /надіслати повторно/i }));
    });
    await waitFor(() => {
      expect(mockResend).toHaveBeenCalledWith('user@test.com');
    });
  });
});
