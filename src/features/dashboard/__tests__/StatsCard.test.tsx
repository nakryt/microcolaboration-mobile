import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatsCard } from '../components/StatsCard';

describe('StatsCard', () => {
  it('renders value and label correctly', () => {
    render(<StatsCard label="Партнери" value={42} />);
    expect(screen.getByText('42')).toBeTruthy();
    expect(screen.getByText('Партнери')).toBeTruthy();
  });

  it('renders Skeleton when loading=true', () => {
    const { queryByText } = render(
      <StatsCard label="Партнери" value={42} loading={true} />,
    );
    // When loading, the value and label text are not rendered
    expect(queryByText('42')).toBeNull();
    expect(queryByText('Партнери')).toBeNull();
  });

  it('has correct accessibilityLabel', () => {
    render(<StatsCard label="Конверсії" value={7} />);
    expect(screen.getByLabelText('Конверсії: 7')).toBeTruthy();
  });

  it('renders trend indicator when trend prop is provided', () => {
    render(<StatsCard label="Партнери" value={10} trend="up" />);
    expect(screen.getByText('↑')).toBeTruthy();
  });
});
