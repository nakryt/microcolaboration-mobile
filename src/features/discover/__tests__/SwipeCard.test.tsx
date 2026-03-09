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
  category: 'Food',
  city: 'Kyiv',
  distanceKm: 2.5,
  matchScore: 80,
  matchReasons: ['Audience'],
  collabTypes: ['Discount'],
};

describe('SwipeCard', () => {
  it('renders the candidate name', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByText('Test Biz')).toBeTruthy();
  });

  it('renders the MATCH overlay label', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByText('МАТЧ ❤️')).toBeTruthy();
  });

  it('renders the SKIP overlay label', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByText('ПРОПУСТИТИ ✕')).toBeTruthy();
  });

  it('renders the SUPER overlay label', () => {
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop />);
    expect(screen.getByText('СУПЕР ★')).toBeTruthy();
  });

  it('renders without GestureDetector when isTop=false', () => {
    // Should render the card but without gesture wrapping — no crash
    render(<SwipeCard candidate={mockCandidate} onSwipe={jest.fn()} isTop={false} />);
    expect(screen.getByText('Test Biz')).toBeTruthy();
  });
});
