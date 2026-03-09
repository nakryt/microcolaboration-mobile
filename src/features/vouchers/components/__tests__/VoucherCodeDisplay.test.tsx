import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import { VoucherCodeDisplay } from '../VoucherCodeDisplay';

jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn().mockResolvedValue(undefined),
}));

const mockSetStringAsync = Clipboard.setStringAsync as jest.Mock;

const BASE_PROPS = {
  code: 'SAVE20-XYZ',
  discountPercent: 20,
  businessName: 'Coffee House',
} as const;

describe('VoucherCodeDisplay', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('discount and business name', () => {
    it('renders the discount percentage value', () => {
      const { getByText } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      // The large percentage text
      expect(getByText('20%')).toBeTruthy();
    });

    it('renders a text containing the discount percent via translation', () => {
      const { getAllByText } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      // uk.json: "Знижка {{percent}}%" — resolved as "Знижка 20%"
      const discountTexts = getAllByText(/20/);
      expect(discountTexts.length).toBeGreaterThan(0);
    });

    it('renders the business name via translation', () => {
      const { getByText } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      // uk.json: "у {{business}}" → "у Coffee House"
      expect(getByText(/Coffee House/)).toBeTruthy();
    });
  });

  describe('code accessibility group', () => {
    it('renders the code text inside the component', () => {
      // The code <Text> has accessibilityElementsHidden={true} to prevent VoiceOver
      // from reading it character-by-character. UNSAFE_getByProps bypasses the
      // accessibility filter so we can still assert the text node exists.
      const { UNSAFE_getByProps } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      const codeText = UNSAFE_getByProps({ accessibilityElementsHidden: true });
      expect(codeText).toBeTruthy();
      expect(codeText.props.children).toBe('SAVE20-XYZ');
    });

    it('has an accessible container whose accessibilityLabel contains the code', () => {
      const { getByLabelText } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      // uk.json: "Код ваучера: {{code}}" → "Код ваучера: SAVE20-XYZ"
      expect(getByLabelText(/SAVE20-XYZ/)).toBeTruthy();
    });
  });

  describe('expiry date display', () => {
    it('shows a formatted expiry date when expiresAt is provided', () => {
      const { getByText } = render(
        <VoucherCodeDisplay {...BASE_PROPS} expiresAt="2025-12-31T00:00:00.000Z" />,
      );
      // formatDate returns DD.MM.YYYY; date may differ by timezone but month/year must match
      expect(getByText(/2025/)).toBeTruthy();
      // must NOT show raw ISO string
      const allText = getByText(/2025/).props.children;
      expect(allText).not.toContain('T00:00');
    });

    it('does not show expiry section when expiresAt is null', () => {
      const { queryByText } = render(
        <VoucherCodeDisplay {...BASE_PROPS} expiresAt={null} />,
      );
      // uk.json: "Діє до {{date}}" — should not appear
      expect(queryByText(/Діє до/)).toBeNull();
    });

    it('does not show expiry section when expiresAt is undefined', () => {
      const { queryByText } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      expect(queryByText(/Діє до/)).toBeNull();
    });
  });

  describe('copy button', () => {
    it('calls Clipboard.setStringAsync with the voucher code when pressed', async () => {
      const { getByRole } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
      const copyButton = getByRole('button');

      await act(async () => {
        fireEvent.press(copyButton);
      });

      expect(mockSetStringAsync).toHaveBeenCalledTimes(1);
      expect(mockSetStringAsync).toHaveBeenCalledWith('SAVE20-XYZ');
    });

    it('shows "copied" label immediately after press and reverts after timeout', async () => {
      jest.useFakeTimers();
      try {
        const { getByRole } = render(<VoucherCodeDisplay {...BASE_PROPS} />);
        const copyButton = getByRole('button');

        // Initial state: copy label (uk.json: "Копіювати код")
        expect(copyButton.props.accessibilityLabel).toBe('Копіювати код');

        await act(async () => {
          fireEvent.press(copyButton);
        });

        // After press: copied label (uk.json: "Код скопійовано!")
        expect(getByRole('button').props.accessibilityLabel).toBe('Код скопійовано!');

        // Advance past the 2000ms reset timer
        act(() => {
          jest.advanceTimersByTime(2000);
        });

        // Back to copy label
        expect(getByRole('button').props.accessibilityLabel).toBe('Копіювати код');
      } finally {
        jest.useRealTimers();
      }
    });
  });
});
