import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { MatchCard } from '../components/MatchCard';
import type { Match } from '../types/match.types';

// Mock expo-router
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockMatch: Match = {
  id: 'match-001',
  partnerId: 'partner-abc',
  partnerName: 'Флористика Сонях',
  partnerLogo: null,
  score: 87,
  matchedAt: '2026-03-01T10:00:00.000Z',
};

describe('MatchCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders card container', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByTestId('card-match')).toBeTruthy();
  });

  it('renders partner name', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByTestId('text-match-partner-name')).toBeTruthy();
  });

  it('renders score badge', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByTestId('badge-match-score')).toBeTruthy();
    expect(screen.getByTestId('text-match-score')).toBeTruthy();
  });

  it('has correct accessibilityLabel', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByLabelText('Матч з Флористика Сонях')).toBeTruthy();
  });

  it('navigates to match detail on press', () => {
    render(<MatchCard match={mockMatch} />);
    fireEvent.press(screen.getByTestId('button-match-open'));
    expect(mockPush).toHaveBeenCalledWith('/matches/partner-abc');
  });

  it('does not navigate when partnerId contains invalid characters', () => {
    const invalidMatch: Match = { ...mockMatch, partnerId: '../../../etc/passwd' };
    render(<MatchCard match={invalidMatch} />);
    fireEvent.press(screen.getByTestId('button-match-open'));
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('renders formatted date', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByTestId('text-match-date')).toBeTruthy();
  });

  it('shows lock badge when locked=true', () => {
    render(<MatchCard match={mockMatch} locked />);
    expect(screen.getByTestId('badge-match-locked')).toBeTruthy();
    expect(screen.queryByTestId('badge-match-score')).toBeNull();
  });
});
