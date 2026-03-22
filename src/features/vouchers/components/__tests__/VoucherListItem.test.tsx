import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { VoucherListItem } from '../VoucherListItem';
import type { Voucher } from '@/shared/api/vouchers';

const BASE_VOUCHER: Voucher = {
  id: 'voucher-001',
  code: 'TEST-CODE',
  collaborationId: 'collab-001',
  issuedByBusinessId: 'biz-001',
  redeemableAtBusinessId: 'biz-002',
  discountPercent: 15,
  status: 'active',
  issuanceType: 'qr_scan',
  maxRedemptions: 1,
  redemptionCount: 0,
  expiresAt: null,
  issuedAt: '2024-06-01T10:00:00.000Z',
  claimedAt: null,
  redeemedAt: null,
  metadata: null,
};

describe('VoucherListItem', () => {
  describe('content rendering', () => {
    it('renders the voucher code', () => {
      const { getByTestId } = render(<VoucherListItem voucher={BASE_VOUCHER} />);
      expect(getByTestId('text-voucher-title')).toBeTruthy();
    });

    it('renders the discount percent via the Badge', () => {
      const { getByText } = render(<VoucherListItem voucher={BASE_VOUCHER} />);
      // uk.json: "{{percent}}% знижка" → "15% знижка"
      expect(getByText('15% знижка')).toBeTruthy();
    });

    it('renders VoucherStatusBadge with the voucher status', () => {
      const { getByText } = render(<VoucherListItem voucher={BASE_VOUCHER} />);
      // uk.json: statusActive → "Активний"
      expect(getByText('Активний')).toBeTruthy();
    });

    it('renders a different status label when status is redeemed', () => {
      const voucher: Voucher = { ...BASE_VOUCHER, status: 'redeemed' };
      const { getByText } = render(<VoucherListItem voucher={voucher} />);
      // uk.json: statusRedeemed → "Використано"
      expect(getByText('Використано')).toBeTruthy();
    });

    it('renders expiry date when expiresAt is provided', () => {
      const voucher: Voucher = {
        ...BASE_VOUCHER,
        expiresAt: '2025-03-15T00:00:00.000Z',
      };
      const { getByText } = render(<VoucherListItem voucher={voucher} />);
      // uk.json: "Діє до {{date}}" with formatDate → "Діє до 15.03.2025"
      expect(getByText(/Діє до/)).toBeTruthy();
      expect(getByText(/15\.03\.2025/)).toBeTruthy();
    });

    it('does not render expiry row when expiresAt is null', () => {
      const { queryByText } = render(<VoucherListItem voucher={BASE_VOUCHER} />);
      expect(queryByText(/Діє до/)).toBeNull();
    });

    it('renders issuedAt date', () => {
      const { getByText } = render(<VoucherListItem voucher={BASE_VOUCHER} />);
      // uk.json: "Видано {{date}}" → "Видано 01.06.2024"
      expect(getByText(/Видано/)).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('calls onPress with the voucher when pressed', () => {
      const onPress = jest.fn();
      const { getByTestId } = render(
        <VoucherListItem voucher={BASE_VOUCHER} onPress={onPress} />,
      );
      fireEvent.press(getByTestId('item-voucher'));
      expect(onPress).toHaveBeenCalledTimes(1);
      expect(onPress).toHaveBeenCalledWith(BASE_VOUCHER);
    });

    it('does not throw when onPress is not provided', () => {
      const { getByTestId } = render(<VoucherListItem voucher={BASE_VOUCHER} />);
      expect(() => fireEvent.press(getByTestId('item-voucher'))).not.toThrow();
    });
  });

  describe('minimal props', () => {
    it('renders without crashing using only required voucher fields', () => {
      const minimalVoucher: Voucher = {
        id: 'v-min',
        code: 'MIN-001',
        collaborationId: 'c-001',
        issuedByBusinessId: 'b-001',
        redeemableAtBusinessId: 'b-002',
        discountPercent: 5,
        status: 'pending_claim',
        issuanceType: 'manual',
        maxRedemptions: 1,
        redemptionCount: 0,
        expiresAt: null,
        issuedAt: '2024-01-01T00:00:00.000Z',
        claimedAt: null,
        redeemedAt: null,
        metadata: null,
      };
      const { getByTestId } = render(<VoucherListItem voucher={minimalVoucher} />);
      expect(getByTestId('item-voucher')).toBeTruthy();
    });
  });
});
