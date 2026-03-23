import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { SwipeStack } from '../components/SwipeStack';
import type { DiscoverCandidate } from '../types/discover.types';

// Mocks for Reanimated and Gesture Handler (heavy native modules)
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-gesture-handler', () => ({
  GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  Gesture: { Pan: () => ({ onUpdate: () => ({ onEnd: () => ({}) }) }) },
}));
jest.mock('expo-image', () => ({
  Image: 'Image',
}));

const makeCandidate = (id: string): DiscoverCandidate => ({
  id,
  name: `Business ${id}`,
  logo: null,
  category: { name: 'Café', icon: null, color: null },
  city: 'Kyiv',
  distanceKm: 1.0,
  matchScore: 75,
  matchReasons: [],
  collabTypes: [],
});

describe('SwipeStack', () => {
  const onSwipe = jest.fn();
  const onNeedMore = jest.fn();

  beforeEach(() => jest.clearAllMocks());

  it('renders the swipe stack container', () => {
    const candidates = [makeCandidate('a'), makeCandidate('b'), makeCandidate('c')];
    render(
      <SwipeStack
        candidates={candidates}
        onSwipe={onSwipe}
        onNeedMore={onNeedMore}
      />,
    );
    expect(screen.getByTestId('stack-swipe')).toBeTruthy();
  });

  it('renders top candidate name', () => {
    const candidates = [makeCandidate('a'), makeCandidate('b'), makeCandidate('c')];
    render(
      <SwipeStack
        candidates={candidates}
        onSwipe={onSwipe}
        onNeedMore={onNeedMore}
      />,
    );
    expect(screen.getByText('Business a')).toBeTruthy();
  });

  it('renders at most 3 cards from the queue', () => {
    const candidates = [
      makeCandidate('x1'),
      makeCandidate('x2'),
      makeCandidate('x3'),
      makeCandidate('x4'),
      makeCandidate('x5'),
    ];
    render(
      <SwipeStack
        candidates={candidates}
        onSwipe={onSwipe}
        onNeedMore={onNeedMore}
      />,
    );
    // Candidates x4 and x5 should not be in the visible stack
    expect(screen.queryByText('Business x4')).toBeNull();
    expect(screen.queryByText('Business x5')).toBeNull();
  });

  it('renders empty without crashing when candidates is empty', () => {
    render(
      <SwipeStack
        candidates={[]}
        onSwipe={onSwipe}
        onNeedMore={onNeedMore}
      />,
    );
    expect(screen.getByTestId('stack-swipe')).toBeTruthy();
    expect(screen.queryByText(/Business/)).toBeNull();
  });

  it('calls onNeedMore when candidates count is at or below threshold', () => {
    const candidates = [makeCandidate('a'), makeCandidate('b')];
    render(
      <SwipeStack
        candidates={candidates}
        onSwipe={onSwipe}
        onNeedMore={onNeedMore}
      />,
    );
    expect(onNeedMore).toHaveBeenCalled();
  });

  it('notifies onTopCandidateChange with first candidate on mount', () => {
    const onTopCandidateChange = jest.fn();
    const candidates = [makeCandidate('top'), makeCandidate('second')];
    render(
      <SwipeStack
        candidates={candidates}
        onSwipe={onSwipe}
        onNeedMore={onNeedMore}
        onTopCandidateChange={onTopCandidateChange}
      />,
    );
    expect(onTopCandidateChange).toHaveBeenCalledWith(expect.objectContaining({ id: 'top' }));
  });
});
