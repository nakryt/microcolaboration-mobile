import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DiscoverEmptyState } from '../components/DiscoverEmptyState';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DiscoverEmptyState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the empty-state-discover container', () => {
      const { getByTestId } = render(<DiscoverEmptyState onRefresh={jest.fn()} />);
      expect(getByTestId('empty-state-discover')).toBeTruthy();
    });

    it('renders the empty title text element', () => {
      const { getByTestId } = render(<DiscoverEmptyState onRefresh={jest.fn()} />);
      expect(getByTestId('text-empty-title')).toBeTruthy();
    });

    it('renders the retry button', () => {
      const { getByTestId } = render(<DiscoverEmptyState onRefresh={jest.fn()} />);
      expect(getByTestId('button-retry')).toBeTruthy();
    });

    it('displays the discover.empty.title translation key', () => {
      const { getByTestId } = render(<DiscoverEmptyState onRefresh={jest.fn()} />);
      expect(getByTestId('text-empty-title').props.children).toBe('discover.empty.title');
    });
  });

  describe('interaction', () => {
    it('calls onRefresh when the retry button is pressed', () => {
      const onRefresh = jest.fn();
      const { getByTestId } = render(<DiscoverEmptyState onRefresh={onRefresh} />);
      fireEvent.press(getByTestId('button-retry'));
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });
});
