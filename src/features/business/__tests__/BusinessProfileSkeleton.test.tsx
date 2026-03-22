import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BusinessProfileSkeleton } from '../components/BusinessProfileSkeleton';

jest.mock('@/components/ui/Skeleton', () => ({
  Skeleton: (props: Record<string, unknown>) => {
    const { View } = require('react-native');
    return <View testID="skeleton-item" className={props.className as string} />;
  },
}));

describe('BusinessProfileSkeleton', () => {
  it('renders without crashing', () => {
    render(<BusinessProfileSkeleton />);

    expect(screen.getByTestId('skeleton-business-profile')).toBeTruthy();
  });

  it('renders multiple skeleton items for loading state', () => {
    render(<BusinessProfileSkeleton />);

    const skeletonItems = screen.getAllByTestId('skeleton-item');

    // Header: 4 skeletons; info section: 5; social section: 4; verification section: 2
    // Total: 15 skeleton elements
    expect(skeletonItems.length).toBeGreaterThanOrEqual(10);
  });
});
