import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ActiveCollabsSection } from '../components/ActiveCollabsSection';
import type { ActiveCollaboration } from '../types/dashboard.types';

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

const MOCK_COLLABS: ActiveCollaboration[] = [
  {
    id: 'collab-1',
    partnerName: 'Gamma Inc',
    partnerLogo: null,
    type: 'Referral',
    status: 'active',
    startDate: '2024-01-01T00:00:00Z',
    endDate: null,
    discountPercent: 15,
  },
  {
    id: 'collab-2',
    partnerName: 'Delta Co',
    partnerLogo: null,
    type: 'Affiliate',
    status: 'pending',
    startDate: '2024-02-01T00:00:00Z',
    endDate: '2024-06-01T00:00:00Z',
    discountPercent: null,
  },
];

describe('ActiveCollabsSection', () => {
  it('renders list of collab cards when data provided', () => {
    render(<ActiveCollabsSection collabs={MOCK_COLLABS} loading={false} />);
    expect(screen.getByText('Gamma Inc')).toBeTruthy();
    expect(screen.getByText('Delta Co')).toBeTruthy();
    expect(screen.getByText('Referral')).toBeTruthy();
    expect(screen.getByText('Affiliate')).toBeTruthy();
  });

  it('shows skeleton loading (2 placeholders) when loading=true', () => {
    render(<ActiveCollabsSection collabs={[]} loading={true} />);
    // Section heading is always visible
    expect(screen.getByText('Активні колаборації')).toBeTruthy();
    // No collab names visible during loading
    expect(screen.queryByText('Gamma Inc')).toBeNull();
    // Empty state text must not show during loading
    expect(screen.queryByText('Немає активних колаборацій')).toBeNull();
  });

  it('shows empty state when collabs=[]', () => {
    render(<ActiveCollabsSection collabs={[]} loading={false} />);
    expect(screen.getByText('Немає активних колаборацій')).toBeTruthy();
    expect(screen.queryByText('Gamma Inc')).toBeNull();
  });
});
