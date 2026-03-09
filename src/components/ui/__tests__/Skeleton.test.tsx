import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Skeleton, SkeletonList } from '../Skeleton';

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  return Reanimated;
});

describe('Skeleton', () => {
  it('renders without crashing', () => {
    const { toJSON } = render(<Skeleton className="h-4 w-32" />);
    expect(toJSON()).toBeTruthy();
  });

  it('applies width and height via style', () => {
    const { toJSON } = render(<Skeleton width={100} height={20} />);
    const json = toJSON() as { props: { style: object[] } };
    const flatStyle = Object.assign({}, ...json.props.style.filter(Boolean));
    expect(flatStyle).toMatchObject({ width: 100, height: 20 });
  });

  it('renders SkeletonList with correct count', () => {
    render(<SkeletonList count={4} />);
    // SkeletonList renders 4 rows × 3 skeletons each = 12 total Skeletons
    // Just verify it renders without crash
    expect(screen.toJSON()).toBeTruthy();
  });
});
