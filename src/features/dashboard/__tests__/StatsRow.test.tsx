import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatsRow } from '../components/StatsRow';
import type { DashboardStats } from '../types/dashboard.types';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@/shared/constants/colors', () => ({
  shadowColor: '#000000',
}));

jest.mock('@/shared/lib/cn', () => ({
  cn: (...args: string[]) => args.filter(Boolean).join(' '),
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeStats = (overrides: Partial<DashboardStats> = {}): DashboardStats => ({
  activeCollaborations: 3,
  partners: 7,
  incomingReferrals: 12,
  conversions: 4,
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('StatsRow', () => {
  it('renders the row-stats container', () => {
    render(<StatsRow stats={makeStats()} loading={false} />);
    expect(screen.getByTestId('row-stats')).toBeTruthy();
  });

  it('renders four stat cards when stats are provided', () => {
    render(<StatsRow stats={makeStats()} loading={false} />);
    expect(screen.getAllByTestId('card-stats')).toHaveLength(4);
  });

  it('renders four skeleton cards while loading', () => {
    render(<StatsRow stats={undefined} loading={true} />);
    expect(screen.getAllByTestId('skeleton-stats-card')).toHaveLength(4);
  });

  it('renders zero values correctly when stats have zeros', () => {
    render(
      <StatsRow
        stats={makeStats({ activeCollaborations: 0, partners: 0, incomingReferrals: 0, conversions: 0 })}
        loading={false}
      />,
    );
    const valueElements = screen.getAllByTestId('text-stats-value');
    expect(valueElements).toHaveLength(4);
    valueElements.forEach((el) => {
      expect(el.props.children).toBe(0);
    });
  });

  it('renders without crashing when stats is undefined and not loading', () => {
    render(<StatsRow stats={undefined} loading={false} />);
    // Renders 4 StatsCards with value 0 (fallback via nullish coalescing)
    expect(screen.getAllByTestId('card-stats')).toHaveLength(4);
  });
});
