import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { VoucherClaimCard } from '../VoucherClaimCard';
import type { ClaimPreviewResponse, ClaimVoucherResponse } from '@/shared/api/vouchers';

// ─── Mock useClaimVoucher ─────────────────────────────────────────────────────
// We control `mutate` so we can simulate pending, success, and error states.
const mockMutate = jest.fn();
let mockIsPending = false;
let mockError: Error | null = null;

jest.mock('../../queries/useClaimVoucher', () => ({
  useClaimVoucher: () => ({
    mutate: mockMutate,
    isPending: mockIsPending,
    error: mockError,
  }),
}));

// ─── Mock expo-clipboard (required by VoucherCodeDisplay rendered on success) ─
jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn().mockResolvedValue(undefined),
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

function renderCard(preview: ClaimPreviewResponse) {
  const queryClient = createQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <VoucherClaimCard preview={preview} />
    </QueryClientProvider>,
  );
}

const BASE_PREVIEW: ClaimPreviewResponse = {
  discountPercent: 25,
  redeemableAtBusinessName: 'Roastery Café',
  redeemableAtBusinessCity: 'Kyiv',
  collaborationId: 'collab-abc',
  claimToken: 'tok_valid123',
};

const CLAIMED_VOUCHER: ClaimVoucherResponse = {
  code: 'CLAIMED-001',
  discountPercent: 25,
  redeemableAtBusinessName: 'Roastery Café',
  redeemableAtBusinessCity: 'Kyiv',
  expiresAt: null,
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('VoucherClaimCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockError = null;
  });

  describe('preview rendering', () => {
    it('renders the discount percentage from the preview', () => {
      const { getByText } = renderCard(BASE_PREVIEW);
      expect(getByText('25%')).toBeTruthy();
    });

    it('renders the business name from the preview', () => {
      const { getByText } = renderCard(BASE_PREVIEW);
      expect(getByText(/Roastery Café/)).toBeTruthy();
    });

    it('renders the city when redeemableAtBusinessCity is provided', () => {
      const { getByText } = renderCard(BASE_PREVIEW);
      // uk.json: "{{city}}" → plain city string
      expect(getByText(/Kyiv/)).toBeTruthy();
    });

    it('does not render city when redeemableAtBusinessCity is empty', () => {
      const previewWithoutCity: ClaimPreviewResponse = {
        ...BASE_PREVIEW,
        redeemableAtBusinessCity: '',
      };
      const { queryByText } = renderCard(previewWithoutCity);
      expect(queryByText('Kyiv')).toBeNull();
    });
  });

  describe('email input', () => {
    it('renders the email input field', () => {
      const { getByLabelText } = renderCard(BASE_PREVIEW);
      // uk.json: "Email (необов'язково)"
      expect(getByLabelText(/Email/)).toBeTruthy();
    });

    it('shows validation error text when an invalid email is typed', () => {
      const { getByLabelText, getByText } = renderCard(BASE_PREVIEW);
      const emailInput = getByLabelText(/Email/);

      fireEvent.changeText(emailInput, 'not-an-email');

      // uk.json: auth.validation.emailInvalid → "Введіть дійсний email"
      expect(getByText('Введіть дійсний email')).toBeTruthy();
    });

    it('does not show validation error when email field is empty', () => {
      const { queryByText } = renderCard(BASE_PREVIEW);
      // Empty string → isEmailInvalid is false → no error
      expect(queryByText(/auth\.validation\.emailInvalid/)).toBeNull();
    });

    it('does not show validation error when a valid email is typed', () => {
      const { getByLabelText, queryByText } = renderCard(BASE_PREVIEW);
      const emailInput = getByLabelText(/Email/);

      fireEvent.changeText(emailInput, 'user@example.com');

      expect(queryByText(/auth\.validation\.emailInvalid/)).toBeNull();
    });
  });

  describe('claim button disabled state', () => {
    it('is enabled when email is empty (field is optional)', () => {
      const { getByRole } = renderCard(BASE_PREVIEW);
      // uk.json: "Отримати ваучер"
      const button = getByRole('button', { name: /Отримати ваучер/ });
      expect(button.props.accessibilityState?.disabled).toBeFalsy();
    });

    it('is disabled when email contains an invalid value', () => {
      const { getByLabelText, getByRole } = renderCard(BASE_PREVIEW);
      fireEvent.changeText(getByLabelText(/Email/), 'bad@');

      const button = getByRole('button', { name: /Отримати ваучер/ });
      expect(button.props.accessibilityState?.disabled).toBe(true);
    });

    it('is enabled when a valid email is entered', () => {
      const { getByLabelText, getByRole } = renderCard(BASE_PREVIEW);
      fireEvent.changeText(getByLabelText(/Email/), 'good@email.com');

      const button = getByRole('button', { name: /Отримати ваучер/ });
      expect(button.props.accessibilityState?.disabled).toBeFalsy();
    });
  });

  describe('on successful claim', () => {
    it('calls mutate when claim button is pressed', () => {
      const { getByRole } = renderCard(BASE_PREVIEW);
      fireEvent.press(getByRole('button', { name: /Отримати ваучер/ }));
      expect(mockMutate).toHaveBeenCalledTimes(1);
    });

    it('passes trimmed email and undefined phone when only email provided', () => {
      const { getByLabelText, getByRole } = renderCard(BASE_PREVIEW);
      fireEvent.changeText(getByLabelText(/Email/), '  hello@test.com  ');

      fireEvent.press(getByRole('button', { name: /Отримати ваучер/ }));

      expect(mockMutate).toHaveBeenCalledWith(
        { customerEmail: 'hello@test.com', customerPhone: undefined },
        expect.any(Object),
      );
    });

    it('shows VoucherCodeDisplay with the claimed code after successful claim', async () => {
      const { getByRole, getByLabelText } = renderCard(BASE_PREVIEW);

      // Simulate mutate calling onSuccess immediately
      mockMutate.mockImplementation((_payload: unknown, options: { onSuccess: (data: ClaimVoucherResponse) => void }) => {
        options.onSuccess(CLAIMED_VOUCHER);
      });

      await act(async () => {
        fireEvent.press(getByRole('button', { name: /Отримати ваучер/ }));
      });

      // VoucherCodeDisplay wraps the code in an accessible View with an accessibilityLabel.
      // The inner <Text> uses accessibilityElementsHidden so we find it via the label.
      // uk.json: "Код ваучера: {{code}}" → "Код ваучера: CLAIMED-001"
      await waitFor(() => {
        expect(getByLabelText(/CLAIMED-001/)).toBeTruthy();
      });
    });

    it('shows success message text after claim', async () => {
      const { getByRole, getByText } = renderCard(BASE_PREVIEW);

      mockMutate.mockImplementation((_payload: unknown, options: { onSuccess: (data: ClaimVoucherResponse) => void }) => {
        options.onSuccess(CLAIMED_VOUCHER);
      });

      await act(async () => {
        fireEvent.press(getByRole('button', { name: /Отримати ваучер/ }));
      });

      // uk.json: "Ваучер отримано!"
      await waitFor(() => {
        expect(getByText('Ваучер отримано!')).toBeTruthy();
      });
    });
  });
});
