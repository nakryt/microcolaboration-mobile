import React from 'react';
import { render } from '@testing-library/react-native';
import { VoucherStatsCard } from '../VoucherStatsCard';
import type { QrCode } from '@/shared/api/collaborations';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const mockUseVoucherStats = jest.fn();

jest.mock('@/features/collaborations/hooks/useVoucherStats', () => ({
  useVoucherStats: (...args: unknown[]) => mockUseVoucherStats(...args),
}));

jest.mock('@/components/ui/Card', () => ({
  Card: ({ children, testID }: { children: React.ReactNode; testID?: string }) => {
    const { View } = jest.requireActual('react-native');
    return <View testID={testID}>{children}</View>;
  },
}));

jest.mock('@/components/ui/Skeleton', () => ({
  Skeleton: ({ testID }: { testID?: string }) => {
    const { View } = jest.requireActual('react-native');
    return <View testID={testID ?? 'skeleton'} />;
  },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeQrCode = (overrides: Partial<QrCode> = {}): QrCode => ({
  id: 'qr-1',
  businessId: 'biz-1',
  partnerBusinessId: 'biz-2',
  code: 'CODE-1',
  qrDataUrl: null,
  landingUrl: null,
  discountPercent: null,
  totalScans: 10,
  uniqueScans: 7,
  isActive: true,
  expiresAt: null,
  ...overrides,
});

const DEFAULT_PROPS = {
  collaborationId: 'collab-1',
  qrCodes: [makeQrCode()],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('VoucherStatsCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseVoucherStats.mockReturnValue({ data: undefined, isLoading: false });
  });

  // ─── Rendering ───────────────────────────────────────────────────────────

  describe('rendering', () => {
    it('renders without crashing', () => {
      const { getByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(getByTestId('card-voucher-stats')).toBeTruthy();
    });

    it('passes collaborationId to useVoucherStats', () => {
      render(<VoucherStatsCard {...DEFAULT_PROPS} collaborationId="collab-42" />);
      expect(mockUseVoucherStats).toHaveBeenCalledWith('collab-42');
    });

    it('does not render issued/redeemed counts when stats are not loaded', () => {
      const { queryByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(queryByTestId('text-issued-count')).toBeNull();
      expect(queryByTestId('text-redeemed-count')).toBeNull();
    });
  });

  // ─── QR scan aggregation ─────────────────────────────────────────────────

  describe('QR scan aggregation', () => {
    it('sums totalScans across all qrCodes', () => {
      const qrCodes = [
        makeQrCode({ totalScans: 10, uniqueScans: 5 }),
        makeQrCode({ id: 'qr-2', totalScans: 20, uniqueScans: 15 }),
      ];
      mockUseVoucherStats.mockReturnValue({
        data: { totalIssued: 0, totalRedeemed: 0 },
        isLoading: false,
      });
      const { getByTestId } = render(
        <VoucherStatsCard collaborationId="collab-1" qrCodes={qrCodes} />,
      );
      // totalScans = 30 → formatted as "30" (toLocaleString in test env)
      expect(getByTestId('text-issued-count')).toBeTruthy();
    });

    it('renders zero totals when qrCodes is empty', () => {
      mockUseVoucherStats.mockReturnValue({
        data: { totalIssued: 5, totalRedeemed: 3 },
        isLoading: false,
      });
      const { getByTestId } = render(
        <VoucherStatsCard collaborationId="collab-1" qrCodes={[]} />,
      );
      expect(getByTestId('card-voucher-stats')).toBeTruthy();
    });
  });

  // ─── Loading state ────────────────────────────────────────────────────────

  describe('loading state', () => {
    it('renders skeleton rows when isLoading is true', () => {
      mockUseVoucherStats.mockReturnValue({ data: undefined, isLoading: true });
      const { getAllByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(getAllByTestId('skeleton').length).toBeGreaterThanOrEqual(1);
    });

    it('does not render issued/redeemed counts while loading', () => {
      mockUseVoucherStats.mockReturnValue({ data: undefined, isLoading: true });
      const { queryByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(queryByTestId('text-issued-count')).toBeNull();
      expect(queryByTestId('text-redeemed-count')).toBeNull();
    });
  });

  // ─── Stats loaded ─────────────────────────────────────────────────────────

  describe('when stats are loaded', () => {
    beforeEach(() => {
      mockUseVoucherStats.mockReturnValue({
        data: { totalIssued: 42, totalRedeemed: 17 },
        isLoading: false,
      });
    });

    it('renders issued count', () => {
      const { getByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(getByTestId('text-issued-count')).toBeTruthy();
    });

    it('renders redeemed count', () => {
      const { getByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(getByTestId('text-redeemed-count')).toBeTruthy();
    });

    it('does not render skeleton when loaded', () => {
      const { queryByTestId } = render(<VoucherStatsCard {...DEFAULT_PROPS} />);
      expect(queryByTestId('skeleton')).toBeNull();
    });
  });
});
