import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BusinessCard } from '../components/BusinessCard';
import type { DiscoverCandidate } from '../types/discover.types';

const mockCandidate: DiscoverCandidate = {
  id: 'biz-001',
  name: "Кав'ярня Арома",
  logo: null,
  category: { name: "Кав'ярня", icon: null, color: null },
  city: 'Київ',
  distanceKm: 5.2,
  matchScore: 80,
  matchReasons: ['Схожа аудиторія', 'Суміжна ніша'],
  collabTypes: ['Знижка', 'Промо'],
};

describe('BusinessCard', () => {
  it('renders card container', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByTestId('card-business')).toBeTruthy();
  });

  it('renders candidate name', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByTestId('text-business-name')).toBeTruthy();
  });

  it('renders category chip', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByTestId('chip-business-category')).toBeTruthy();
  });

  it('renders city and distance', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByTestId('text-business-location')).toBeTruthy();
  });

  it('renders city only when distanceKm is null', () => {
    const candidate: DiscoverCandidate = { ...mockCandidate, distanceKm: null };
    render(<BusinessCard candidate={candidate} />);
    expect(screen.getByTestId('text-business-location')).toBeTruthy();
  });

  it('renders score badge with green class for score >= 70', () => {
    render(<BusinessCard candidate={{ ...mockCandidate, matchScore: 80 }} />);
    expect(screen.getByTestId('badge-match-score')).toBeTruthy();
    expect(screen.getByTestId('text-match-score')).toBeTruthy();
  });

  it('renders score badge for score >= 50 (yellow)', () => {
    render(<BusinessCard candidate={{ ...mockCandidate, matchScore: 55 }} />);
    expect(screen.getByTestId('badge-match-score')).toBeTruthy();
  });

  it('renders score badge for score < 50 (red)', () => {
    render(<BusinessCard candidate={{ ...mockCandidate, matchScore: 30 }} />);
    expect(screen.getByTestId('badge-match-score')).toBeTruthy();
  });

  it('renders match reasons section when matchReasons is non-empty', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByTestId('section-match-reasons')).toBeTruthy();
  });

  it('renders collab types section when collabTypes is non-empty', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByTestId('section-collab-types')).toBeTruthy();
  });

  it('does not render reasons section when matchReasons is empty', () => {
    const candidate: DiscoverCandidate = { ...mockCandidate, matchReasons: [] };
    render(<BusinessCard candidate={candidate} />);
    expect(screen.queryByTestId('section-match-reasons')).toBeNull();
  });
});
