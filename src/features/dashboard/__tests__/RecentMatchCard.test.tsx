import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { RecentMatchCard } from '../components/RecentMatchCard';
import type { RecentMatch } from '../types/dashboard.types';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

jest.mock('@/shared/lib/images', () => ({
  isSafeImageUrl: (url: string | null) => url?.startsWith('https://') ?? false,
}));

jest.mock('@/shared/constants/images', () => ({
  DEFAULT_BLURHASH: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj',
}));

jest.mock('@/shared/constants/colors', () => ({
  shadowColor: '#000000',
}));

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeMatch = (overrides: Partial<RecentMatch> = {}): RecentMatch => ({
  id: 'match-1',
  partnerId: 'partner-abc123',
  partnerName: 'Bakery Co',
  partnerLogo: 'https://example.com/logo.png',
  score: 87,
  matchedAt: '2026-03-01T00:00:00Z',
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('RecentMatchCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the card container', () => {
      const { getByTestId } = render(<RecentMatchCard match={makeMatch()} />);
      expect(getByTestId('card-recent-match')).toBeTruthy();
    });

    it('renders the view-match button', () => {
      const { getByTestId } = render(<RecentMatchCard match={makeMatch()} />);
      expect(getByTestId('button-view-match')).toBeTruthy();
    });

    it('renders partner name', () => {
      const { getByTestId } = render(<RecentMatchCard match={makeMatch()} />);
      expect(getByTestId('text-match-name').props.children).toBe('Bakery Co');
    });

    it('renders without crashing when partnerLogo is null', () => {
      const { getByTestId } = render(<RecentMatchCard match={makeMatch({ partnerLogo: null })} />);
      expect(getByTestId('card-recent-match')).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('navigates to the match route on press', () => {
      const { getByTestId } = render(
        <RecentMatchCard match={makeMatch({ partnerId: 'partner-abc123' })} />,
      );
      fireEvent.press(getByTestId('button-view-match'));
      expect(mockPush).toHaveBeenCalledWith('/matches/partner-abc123');
    });

    it('does not navigate when partnerId fails the safe-id check', () => {
      const { getByTestId } = render(
        <RecentMatchCard match={makeMatch({ partnerId: 'bad id with spaces!' })} />,
      );
      fireEvent.press(getByTestId('button-view-match'));
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
