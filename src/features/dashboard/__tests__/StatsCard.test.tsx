import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatsCard } from '../components/StatsCard';

describe('StatsCard', () => {
  it('renders value and label correctly', () => {
    render(<StatsCard label="Партнери" value={42} />);
    expect(screen.getByTestId('text-stats-value')).toBeTruthy();
    expect(screen.getByTestId('text-stats-label')).toBeTruthy();
  });

  it('renders Skeleton when loading=true', () => {
    render(<StatsCard label="Партнери" value={42} loading={true} />);
    // When loading, the skeleton container is rendered instead of the card
    expect(screen.getByTestId('skeleton-stats-card')).toBeTruthy();
    expect(screen.queryByTestId('card-stats')).toBeNull();
  });

  it('has correct accessibilityLabel', () => {
    render(<StatsCard label="Конверсії" value={7} />);
    expect(screen.getByLabelText('Конверсії: 7')).toBeTruthy();
  });

  it('renders trend indicator when trend prop is provided', () => {
    render(<StatsCard label="Партнери" value={10} trend="up" />);
    expect(screen.getByTestId('text-stats-trend')).toBeTruthy();
  });
});
