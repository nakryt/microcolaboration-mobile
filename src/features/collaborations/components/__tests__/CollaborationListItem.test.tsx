import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CollaborationListItem } from '../CollaborationListItem';
import type { Collaboration } from '@/shared/api/collaborations';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      if (params) return `${key}:${JSON.stringify(params)}`;
      return key;
    },
  }),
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

jest.mock('@/shared/lib/cn', () => ({
  cn: (...args: string[]) => args.filter(Boolean).join(' '),
}));

jest.mock('@/components/ui/StatusBadge', () => ({
  StatusBadge: ({ testID }: { testID?: string }) => {
    const { View } = jest.requireActual('react-native');
    return <View testID={testID ?? 'status-badge'} />;
  },
}));

jest.mock('@/components/ui/Badge', () => ({
  Badge: () => {
    const { View } = jest.requireActual('react-native');
    return <View testID="badge" />;
  },
}));

jest.mock('../utils/statusMapping', () => ({
  toStatusType: (status: string) => status,
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeCollaboration = (overrides: Partial<Collaboration> = {}): Collaboration => ({
  id: 'collab-1',
  businessAId: 'biz-a',
  businessBId: 'biz-b',
  templateId: null,
  type: 'discount',
  title: 'Coffee Partnership',
  terms: null,
  status: 'active',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  totalScansA: 10,
  totalScansB: 5,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  partner: { id: 'partner-1', name: 'Bakery Co', logoUrl: 'https://example.com/logo.png' },
  template: null,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CollaborationListItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── Rendering ───────────────────────────────────────────────────────────

  describe('rendering', () => {
    it('renders without crashing', () => {
      const { getByTestId } = render(
        <CollaborationListItem collaboration={makeCollaboration()} />,
      );
      expect(getByTestId('item-collaboration')).toBeTruthy();
    });

    it('renders partner name', () => {
      const { getByTestId } = render(
        <CollaborationListItem collaboration={makeCollaboration()} />,
      );
      expect(getByTestId('text-partner-name').props.children).toBe('Bakery Co');
    });

    it('renders fallback partner name when partner is null', () => {
      const { getByTestId } = render(
        <CollaborationListItem collaboration={makeCollaboration({ partner: null })} />,
      );
      expect(getByTestId('text-partner-name').props.children).toBe('—');
    });

    it('renders status badge', () => {
      const { getByTestId } = render(
        <CollaborationListItem collaboration={makeCollaboration()} />,
      );
      expect(getByTestId('badge-status')).toBeTruthy();
    });

    it('renders date text', () => {
      const { getByTestId } = render(
        <CollaborationListItem collaboration={makeCollaboration()} />,
      );
      expect(getByTestId('text-date')).toBeTruthy();
    });

    it('renders formatted start and end dates when both are present', () => {
      const { getByTestId } = render(
        <CollaborationListItem
          collaboration={makeCollaboration({ startDate: '2024-01-01', endDate: '2024-12-31' })}
        />,
      );
      const dateText = getByTestId('text-date').props.children;
      const flatText = Array.isArray(dateText) ? dateText.join('') : String(dateText);
      expect(flatText).toContain('formatted:2024-01-01');
      expect(flatText).toContain('formatted:2024-12-31');
    });

    it('renders no-end-date key when endDate is null', () => {
      const { getByTestId } = render(
        <CollaborationListItem
          collaboration={makeCollaboration({ endDate: null })}
        />,
      );
      const dateText = getByTestId('text-date').props.children;
      const flatText = Array.isArray(dateText) ? dateText.join('') : String(dateText);
      expect(flatText).toContain('collaborations.detail.noEndDate');
    });

    it('renders em-dash when startDate is null', () => {
      const { getByTestId } = render(
        <CollaborationListItem
          collaboration={makeCollaboration({ startDate: null })}
        />,
      );
      const dateText = getByTestId('text-date').props.children;
      const flatText = Array.isArray(dateText) ? dateText.join('') : String(dateText);
      expect(flatText).toContain('—');
    });
  });

  // ─── Interaction ─────────────────────────────────────────────────────────

  describe('interaction', () => {
    it('navigates to collaboration detail on press', () => {
      const { getByTestId } = render(
        <CollaborationListItem collaboration={makeCollaboration({ id: 'collab-1' })} />,
      );
      fireEvent.press(getByTestId('item-collaboration'));
      expect(mockPush).toHaveBeenCalledWith('/campaigns/collab-1');
    });

    it('does not navigate when id fails safe-id check', () => {
      const { getByTestId } = render(
        <CollaborationListItem
          collaboration={makeCollaboration({ id: 'bad id with spaces!' })}
        />,
      );
      fireEvent.press(getByTestId('item-collaboration'));
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
