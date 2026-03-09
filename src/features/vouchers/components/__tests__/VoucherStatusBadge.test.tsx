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
      const { getByText } = render(<VoucherStatusBadge status={status} />);
      expect(getByText(STATUS_LABELS[status])).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('has accessibilityRole="text" on the container View', () => {
      const { getByRole } = render(<VoucherStatusBadge status="active" />);
      expect(getByRole('text')).toBeTruthy();
    });
  });

  describe('CSS class variants', () => {
    // getByRole('text') resolves to the inner <Text> element in RNTL because React Native
    // maps accessibilityRole="text" on a View to the text role. We use UNSAFE_getAllByProps
    // to target the outer container View directly by its accessibilityRole prop.
    it.each(ALL_STATUSES)(
      'applies correct background class for status "%s"',
      (status) => {
        const { UNSAFE_getAllByProps } = render(<VoucherStatusBadge status={status} />);
        // The outer View has accessibilityRole="text" and carries the bg class
        const containers = UNSAFE_getAllByProps({ accessibilityRole: 'text' });
        const outerContainer = containers[0];
        expect(outerContainer).toBeTruthy();
        expect(outerContainer.props.className).toContain(STATUS_BG_CLASSES[status]);
      },
    );
  });

  describe('className prop', () => {
    it('appends custom className to the container', () => {
      const { UNSAFE_getAllByProps } = render(
        <VoucherStatusBadge status="active" className="mt-2 custom-class" />,
      );
      const containers = UNSAFE_getAllByProps({ accessibilityRole: 'text' });
      const outerContainer = containers[0];
      expect(outerContainer.props.className).toContain('mt-2');
      expect(outerContainer.props.className).toContain('custom-class');
    });

    it('renders without error when className is omitted', () => {
      const { getByRole } = render(<VoucherStatusBadge status="expired" />);
      expect(getByRole('text')).toBeTruthy();
    });
  });
});
