import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { SwipeCard } from '../components/SwipeCard';
import type { DiscoverCandidate } from '../types/discover.types';

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-gesture-handler', () => ({
  GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  Gesture: {
    Pan: () => ({ onUpdate: () => ({ onEnd: () => ({}) }) }),
  },
}));
jest.mock('expo-image', () => ({
  Image: 'Image',
}));

const mockCandidate: DiscoverCandidate = {
  id: 'c1',
  name: 'Test Biz',
  logo: null,
  category: { name: 'Food', icon: null, color: null },
  city: 'Kyiv',
  distanceKm: 2.5,
  matchScore: 80,
  matchReasons: ['Audience'],
  collabTypes: ['Discount'],
};

describe('SwipeCard', () => {
  it('renders the swipe card container', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByTestId('card-swipe')).toBeTruthy();
  });

  it('renders the candidate name via BusinessCard', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByTestId('text-business-name')).toBeTruthy();
  });

  it('renders the MATCH overlay', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByTestId('overlay-swipe-right')).toBeTruthy();
    expect(screen.getByTestId('text-overlay-match')).toBeTruthy();
  });

  it('renders the SKIP overlay', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByTestId('overlay-swipe-left')).toBeTruthy();
    expect(screen.getByTestId('text-overlay-skip')).toBeTruthy();
  });

  it('renders the SUPER overlay', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByTestId('overlay-swipe-super')).toBeTruthy();
    expect(screen.getByTestId('text-overlay-super')).toBeTruthy();
  });

  it('renders without GestureDetector when isTop=false', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop={false} />);
    expect(screen.getByTestId('card-swipe')).toBeTruthy();
  });
});
