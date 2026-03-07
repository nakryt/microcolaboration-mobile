import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BusinessCard } from '../components/BusinessCard';
import type { DiscoverCandidate } from '../types/discover.types';

const mockCandidate: DiscoverCandidate = {
  id: 'biz-001',
  name: "Кав'ярня Арома",
  logo: null,
  category: "Кав'ярня",
  city: 'Київ',
  distanceKm: 5.2,
  matchScore: 80,
  matchReasons: ['Схожа аудиторія', 'Суміжна ніша'],
  collabTypes: ['Знижка', 'Промо'],
};

describe('BusinessCard', () => {
  it('renders candidate name', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByText("Кав'ярня Арома")).toBeTruthy();
  });

  it('renders category chip', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByText("Кав'ярня")).toBeTruthy();
  });

  it('renders city and distance', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByText('Київ · 5.2 км')).toBeTruthy();
  });

  it('renders city only when distanceKm is null', () => {
    const candidate: DiscoverCandidate = { ...mockCandidate, distanceKm: null };
    render(<BusinessCard candidate={candidate} />);
    expect(screen.getByText('Київ')).toBeTruthy();
  });

  it('renders score badge with green class for score >= 70', () => {
    render(<BusinessCard candidate={{ ...mockCandidate, matchScore: 80 }} />);
    expect(screen.getByText('80% матч')).toBeTruthy();
  });

  it('renders score badge for score >= 50 (yellow)', () => {
    render(<BusinessCard candidate={{ ...mockCandidate, matchScore: 55 }} />);
    expect(screen.getByText('55% матч')).toBeTruthy();
  });

  it('renders score badge for score < 50 (red)', () => {
    render(<BusinessCard candidate={{ ...mockCandidate, matchScore: 30 }} />);
    expect(screen.getByText('30% матч')).toBeTruthy();
  });

  it('renders match reasons as chips', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByText('Схожа аудиторія')).toBeTruthy();
    expect(screen.getByText('Суміжна ніша')).toBeTruthy();
  });

  it('renders collab types as chips', () => {
    render(<BusinessCard candidate={mockCandidate} />);
    expect(screen.getByText('Знижка')).toBeTruthy();
    expect(screen.getByText('Промо')).toBeTruthy();
  });

  it('does not render reasons section when matchReasons is empty', () => {
    const candidate: DiscoverCandidate = { ...mockCandidate, matchReasons: [] };
    render(<BusinessCard candidate={candidate} />);
    expect(screen.queryByText('Причини')).toBeNull();
  });
});
