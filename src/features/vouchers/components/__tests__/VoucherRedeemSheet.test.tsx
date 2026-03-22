import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { VoucherRedeemSheet } from '../VoucherRedeemSheet';

// ─── Mock query hooks ─────────────────────────────────────────────────────────

const mockRedeemMutate = jest.fn();
let mockIsRedeeming = false;
let mockRedeemError: Error | null = null;

let mockVoucherData: Record<string, unknown> | undefined = undefined;
let mockIsValidating = false;
let mockValidateError: Error | null = null;
const mockRunValidate = jest.fn();

jest.mock('../../queries/useValidateVoucher', () => ({
  useValidateVoucher: () => ({
    data: mockVoucherData,
    isFetching: mockIsValidating,
    error: mockValidateError,
    refetch: mockRunValidate,
  }),
}));

jest.mock('../../queries/useRedeemVoucher', () => ({
  useRedeemVoucher: () => ({
    mutate: mockRedeemMutate,
    isPending: mockIsRedeeming,
    error: mockRedeemError,
  }),
}));

// ─── Mock shared dependencies ─────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@/shared/lib/cn', () => ({
  cn: (...args: string[]) => args.filter(Boolean).join(' '),
}));

jest.mock('@/shared/lib/format', () => ({
  formatDate: (date: string) => `formatted:${date}`,
}));

jest.mock('@/shared/lib/validation', () => ({
  SAFE_CODE_REGEX: /^[A-Z0-9]{3,20}$/,
}));

jest.mock('@/shared/api/queryKeys', () => ({
  queryKeys: {
    vouchers: {
      validate: (code: string) => ['vouchers', 'validate', code],
    },
  },
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// ─── Mock VoucherStatusBadge ──────────────────────────────────────────────────

jest.mock('../VoucherStatusBadge', () => ({
  VoucherStatusBadge: () => {
    const { View } = jest.requireActual('react-native');
    return <View testID="voucher-status-badge" />;
  },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

function renderSheet(props: Partial<React.ComponentProps<typeof VoucherRedeemSheet>> = {}) {
  const queryClient = createQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <VoucherRedeemSheet visible onClose={jest.fn()} {...props} />
    </QueryClientProvider>,
  );
}

const MOCK_VOUCHER_DATA = {
  code: 'VALID123',
  status: 'active' as const,
  discountPercent: 15,
  issuedByBusinessName: 'Coffee House',
  redemptionCount: 0,
  maxRedemptions: 10,
  expiresAt: '2026-12-31T23:59:59Z',
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('VoucherRedeemSheet', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsRedeeming = false;
    mockRedeemError = null;
    mockVoucherData = undefined;
    mockIsValidating = false;
    mockValidateError = null;
  });

  describe('rendering — initial state', () => {
    it('renders the sheet with testID sheet-redeem-voucher', () => {
      const { getByTestId } = renderSheet();
      expect(getByTestId('sheet-redeem-voucher')).toBeTruthy();
    });

    it('renders the code input field', () => {
      const { getByTestId } = renderSheet();
      expect(getByTestId('input-redeem-code')).toBeTruthy();
    });

    it('does not render the redeem submit button when no voucher is validated yet', () => {
      const { queryByTestId } = renderSheet();
      expect(queryByTestId('button-redeem-submit')).toBeNull();
    });

    it('does not render when visible is false', () => {
      const { queryByTestId } = renderSheet({ visible: false });
      expect(queryByTestId('sheet-redeem-voucher')).toBeNull();
    });
  });

  describe('rendering — after validation', () => {
    it('renders the redeem submit button when voucherData is present', () => {
      mockVoucherData = MOCK_VOUCHER_DATA;
      const { getByTestId } = renderSheet();
      expect(getByTestId('button-redeem-submit')).toBeTruthy();
    });

    it('redeem button is enabled when voucher status is active', () => {
      mockVoucherData = MOCK_VOUCHER_DATA;
      const { getByTestId } = renderSheet();
      const btn = getByTestId('button-redeem-submit');
      expect(btn.props.accessibilityState?.disabled).toBeFalsy();
    });

    it('redeem button is disabled when voucher status is not active', () => {
      mockVoucherData = { ...MOCK_VOUCHER_DATA, status: 'redeemed' };
      const { getByTestId } = renderSheet();
      const btn = getByTestId('button-redeem-submit');
      expect(btn.props.accessibilityState?.disabled).toBe(true);
    });
  });

  describe('interaction — code input', () => {
    it('updates the code input value on change', () => {
      const { getByTestId } = renderSheet();
      fireEvent.changeText(getByTestId('input-redeem-code'), 'VALID123');
      expect(getByTestId('input-redeem-code').props.value).toBe('VALID123');
    });
  });

  describe('interaction — redeem submit', () => {
    it('calls redeemVoucher mutate when the redeem button is pressed', () => {
      mockVoucherData = MOCK_VOUCHER_DATA;
      const { getByTestId } = renderSheet();
      fireEvent.press(getByTestId('button-redeem-submit'));
      expect(mockRedeemMutate).toHaveBeenCalledWith(
        { code: 'VALID123', payload: undefined },
        expect.any(Object),
      );
    });

    it('shows success state after onSuccess is called', async () => {
      mockVoucherData = MOCK_VOUCHER_DATA;
      mockRedeemMutate.mockImplementation((_payload, callbacks) => {
        callbacks.onSuccess();
      });

      const { getByTestId, queryByTestId } = renderSheet();
      fireEvent.press(getByTestId('button-redeem-submit'));

      await waitFor(() => {
        // Redeem button is gone in success state
        expect(queryByTestId('button-redeem-submit')).toBeNull();
      });
    });
  });
});
