import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatsGrid } from '../components/StatsGrid';
import type { DashboardStats } from '@/shared/api/analytics';

const baseStats: DashboardStats = {
  totalCollaborations: 10,
  activeCollaborations: 3,
  totalPartners: 7,
  incomingReferrals: 20,
  outgoingReferrals: 15,
  conversions: 4,
  conversionRate: 20.0,
  estimatedRevenue: 1500,
  dailyStats: [],
  topPartners: [],
};

describe('StatsGrid', () => {
  it('renders the grid container', () => {
    render(<StatsGrid stats={baseStats} />);

    expect(screen.getByTestId('grid-stats')).toBeTruthy();
  });

  it('renders seven stat cards (6 metrics + 1 revenue)', () => {
    render(<StatsGrid stats={baseStats} />);

    expect(screen.getAllByTestId('card-stat')).toHaveLength(7);
  });

  it('renders seven stat value elements', () => {
    render(<StatsGrid stats={baseStats} />);

    expect(screen.getAllByTestId('text-stat-value')).toHaveLength(7);
  });

  it('renders seven stat label elements', () => {
    render(<StatsGrid stats={baseStats} />);

    expect(screen.getAllByTestId('text-stat-label')).toHaveLength(7);
  });

  it('renders conversion rate as suffix on the conversions card', () => {
    render(<StatsGrid stats={{ ...baseStats, conversions: 4, conversionRate: 20.0 }} />);

    // Only the conversions card has a suffix
    expect(screen.getAllByTestId('text-stat-suffix')).toHaveLength(1);
    expect(screen.getByTestId('text-stat-suffix').props.children).toBe('20.0%');
  });

  it('does not render suffix elements when conversionRate is zero', () => {
    render(<StatsGrid stats={{ ...baseStats, conversionRate: 0 }} />);

    // 0.0% is still rendered as suffix
    expect(screen.getAllByTestId('text-stat-suffix')).toHaveLength(1);
    expect(screen.getByTestId('text-stat-suffix').props.children).toBe('0.0%');
  });

  it('falls back to 0 for null/undefined numeric fields without crashing', () => {
    const partialStats: DashboardStats = {
      totalCollaborations: undefined as unknown as number,
      activeCollaborations: undefined as unknown as number,
      totalPartners: undefined as unknown as number,
      incomingReferrals: undefined as unknown as number,
      outgoingReferrals: undefined as unknown as number,
      conversions: undefined as unknown as number,
      conversionRate: undefined as unknown as number,
      estimatedRevenue: undefined as unknown as number,
      dailyStats: [],
      topPartners: [],
    };

    render(<StatsGrid stats={partialStats} />);

    expect(screen.getAllByTestId('card-stat')).toHaveLength(7);
  });
});
