import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CollabCard } from '../components/CollabCard';
import type { ActiveCollaboration } from '../types/dashboard.types';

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

jest.mock('@/shared/lib/format', () => ({
  formatDate: (date: string) => `formatted:${date}`,
}));

jest.mock('@/shared/constants/images', () => ({
  DEFAULT_BLURHASH: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj',
}));

jest.mock('@/shared/constants/colors', () => ({
  shadowColor: '#000000',
}));

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeCollab = (overrides: Partial<ActiveCollaboration> = {}): ActiveCollaboration => ({
  id: 'collab-abc123',
  partnerName: 'Coffee House',
  partnerLogo: 'https://example.com/logo.png',
  type: 'discount',
  status: 'active',
  startDate: '2026-01-01',
  endDate: null,
  discountPercent: null,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CollabCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the card container', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab()} />);
      expect(getByTestId('card-collab')).toBeTruthy();
    });

    it('renders the pressable button', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab()} />);
      expect(getByTestId('button-collab-open')).toBeTruthy();
    });

    it('renders partner name text', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab()} />);
      expect(getByTestId('text-collab-partner').props.children).toBe('Coffee House');
    });

    it('renders status badge text for active status', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ status: 'active' })} />);
      expect(getByTestId('text-collab-status').props.children).toBe('active');
    });

    it('renders status badge text for completed status', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ status: 'completed' })} />);
      expect(getByTestId('text-collab-status').props.children).toBe('completed');
    });

    it('renders status badge text for pending status', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ status: 'pending' })} />);
      expect(getByTestId('text-collab-status').props.children).toBe('pending');
    });

    it('renders without crashing when discountPercent is null', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ discountPercent: null })} />);
      expect(getByTestId('card-collab')).toBeTruthy();
    });

    it('renders without crashing when discountPercent is provided', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ discountPercent: 20 })} />);
      expect(getByTestId('card-collab')).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('calls router.push with the collab id on press', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ id: 'collab-abc123' })} />);
      fireEvent.press(getByTestId('button-collab-open'));
      expect(mockPush).toHaveBeenCalledWith('/campaigns/collab-abc123');
    });

    it('does not navigate when collab id fails the safe-id check', () => {
      const { getByTestId } = render(<CollabCard collab={makeCollab({ id: 'bad id!' })} />);
      fireEvent.press(getByTestId('button-collab-open'));
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
