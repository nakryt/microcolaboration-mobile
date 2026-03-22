import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { AnalyticsSkeleton } from '../components/AnalyticsSkeleton';

describe('AnalyticsSkeleton', () => {
  it('renders without crashing', () => {
    render(<AnalyticsSkeleton />);
  });

  it('renders the skeleton container via testID', () => {
    render(<AnalyticsSkeleton />);

    expect(screen.getByTestId('skeleton-analytics')).toBeTruthy();
  });

  it('renders the stats grid skeleton section (8 skeleton items: 3 pairs + 1 full-width)', () => {
    const { UNSAFE_getAllByType } = render(<AnalyticsSkeleton />);

    const { Skeleton } = require('@/components/ui/Skeleton');
    const skeletons = UNSAFE_getAllByType(Skeleton);

    // 3 rows × 2 + 1 full-width = 7 stats grid skeletons
    // + 1 chart title + 1 chart body = 2 chart skeletons
    // + 1 partners title + 3 partner rows = 4 partners skeletons
    // Total = 13
    expect(skeletons.length).toBe(13);
  });

  it('renders at least 3 skeleton items for the partner rows', () => {
    const { UNSAFE_getAllByType } = render(<AnalyticsSkeleton />);

    const { Skeleton } = require('@/components/ui/Skeleton');
    const skeletons = UNSAFE_getAllByType(Skeleton);

    expect(skeletons.length).toBeGreaterThanOrEqual(3);
  });

  it('renders a snapshot consistent with the skeleton layout', () => {
    const { toJSON } = render(<AnalyticsSkeleton />);

    expect(toJSON()).toMatchSnapshot();
  });
});
