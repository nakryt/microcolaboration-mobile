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

  it('renders partner name', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByText('Флористика Сонях')).toBeTruthy();
  });

  it('renders score badge', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByText('87%')).toBeTruthy();
  });

  it('has correct accessibilityLabel', () => {
    render(<MatchCard match={mockMatch} />);
    expect(screen.getByLabelText('Матч з Флористика Сонях')).toBeTruthy();
  });

  it('navigates to match detail on press', () => {
    render(<MatchCard match={mockMatch} />);
    fireEvent.press(screen.getByLabelText('Матч з Флористика Сонях'));
    expect(mockPush).toHaveBeenCalledWith('/matches/partner-abc');
  });

  it('does not navigate when partnerId contains invalid characters', () => {
    const invalidMatch: Match = { ...mockMatch, partnerId: '../../../etc/passwd' };
    render(<MatchCard match={invalidMatch} />);
    fireEvent.press(screen.getByLabelText('Матч з Флористика Сонях'));
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('renders formatted date', () => {
    render(<MatchCard match={mockMatch} />);
    // formatDate returns DD.MM.YYYY
    expect(screen.getByText('01.03.2026')).toBeTruthy();
  });
});
