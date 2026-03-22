import React from 'react';
import { render } from '@testing-library/react-native';
import { VoucherStatusBadge } from '../VoucherStatusBadge';
import type { VoucherStatus } from '@/shared/api/vouchers';

// Translations are provided by setup.js via uk.json
const STATUS_LABELS: Record<VoucherStatus, string> = {
  pending_claim: 'Очікує',
  active: 'Активний',
  redeemed: 'Використано',
  expired: 'Прострочено',
  cancelled: 'Скасовано',
};

// Expected container bg class per status (light-mode portion is sufficient)
const STATUS_BG_CLASSES: Record<VoucherStatus, string> = {
  pending_claim: 'bg-amber-100',
  active: 'bg-green-100',
  redeemed: 'bg-blue-100',
  expired: 'bg-gray-100',
  cancelled: 'bg-red-100',
};

const ALL_STATUSES: VoucherStatus[] = [
  'pending_claim',
  'active',
  'redeemed',
  'expired',
  'cancelled',
];

describe('VoucherStatusBadge', () => {
  describe('label rendering', () => {
    it.each(ALL_STATUSES)('renders correct label for status "%s"', (status) => {
      const { getByTestId } = render(<VoucherStatusBadge status={status} />);
      expect(getByTestId('text-status-label').props.children).toBe(STATUS_LABELS[status]);
    });
  });

  describe('accessibility', () => {
    it('has accessibilityRole="text" on the container View', () => {
      const { getByTestId } = render(<VoucherStatusBadge status="active" />);
      expect(getByTestId('badge-voucher-status').props.accessibilityRole).toBe('text');
    });
  });

  describe('CSS class variants', () => {
    it.each(ALL_STATUSES)(
      'applies correct background class for status "%s"',
      (status) => {
        const { getByTestId } = render(<VoucherStatusBadge status={status} />);
        const container = getByTestId('badge-voucher-status');
        expect(container.props.className).toContain(STATUS_BG_CLASSES[status]);
      },
    );
  });

  describe('className prop', () => {
    it('appends custom className to the container', () => {
      const { getByTestId } = render(
        <VoucherStatusBadge status="active" className="mt-2 custom-class" />,
      );
      const container = getByTestId('badge-voucher-status');
      expect(container.props.className).toContain('mt-2');
      expect(container.props.className).toContain('custom-class');
    });

    it('renders without error when className is omitted', () => {
      const { getByTestId } = render(<VoucherStatusBadge status="expired" />);
      expect(getByTestId('badge-voucher-status')).toBeTruthy();
    });
  });
});
