import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { RecentMatchesSection } from '../components/RecentMatchesSection';
import type { RecentMatch } from '../types/dashboard.types';

// Mock expo-image so Image renders without native dependencies
jest.mock('expo-image', () => {
  const { View } = require('react-native');
  return { Image: (props: object) => <View testID="expo-image" {...props} /> };
});

// Mock expo-router so useRouter does not crash in tests
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

const MOCK_MATCHES: RecentMatch[] = [
  {
    id: '1',
    partnerId: 'p1',
    partnerName: 'Acme Corp',
    partnerLogo: null,
    score: 87,
    matchedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    partnerId: 'p2',
    partnerName: 'Beta Ltd',
    partnerLogo: null,
    score: 72,
    matchedAt: '2024-01-14T08:00:00Z',
  },
];

describe('RecentMatchesSection', () => {
  it('renders list of match cards when data provided', () => {
    render(<RecentMatchesSection matches={MOCK_MATCHES} loading={false} />);
    expect(screen.getByTestId('section-recent-matches')).toBeTruthy();
    expect(screen.getByText('Acme Corp')).toBeTruthy();
    expect(screen.getByText('Beta Ltd')).toBeTruthy();
  });

  it('shows skeleton loading (3 placeholders) when loading=true', () => {
    render(<RecentMatchesSection matches={[]} loading={true} />);
    expect(screen.getByTestId('skeleton-recent-matches')).toBeTruthy();
    expect(screen.queryByText('Acme Corp')).toBeNull();
    // Empty state must not show during loading
    expect(screen.queryByTestId('empty-state-recent-matches')).toBeNull();
  });

  it('shows empty state when matches=[]', () => {
    render(<RecentMatchesSection matches={[]} loading={false} />);
    expect(screen.getByTestId('empty-state-recent-matches')).toBeTruthy();
    expect(screen.queryByText('Acme Corp')).toBeNull();
  });
});
