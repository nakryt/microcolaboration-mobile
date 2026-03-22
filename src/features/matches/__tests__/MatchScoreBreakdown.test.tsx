import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { MatchScoreBreakdown } from '../components/MatchScoreBreakdown';

describe('MatchScoreBreakdown', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the root container', () => {
    render(<MatchScoreBreakdown score={85} reasons={[]} />);
    expect(screen.getByTestId('section-score-breakdown')).toBeTruthy();
  });

  it('renders the score circle', () => {
    render(<MatchScoreBreakdown score={85} reasons={[]} />);
    expect(screen.getByTestId('bar-score')).toBeTruthy();
  });

  it('displays the score value', () => {
    render(<MatchScoreBreakdown score={72} reasons={[]} />);
    // The score number is inside the circle; verify it is present in the tree
    const circle = screen.getByTestId('bar-score');
    expect(circle).toBeTruthy();
    // Score text node is a direct child — query the whole tree for the value
    expect(screen.getByText('72')).toBeTruthy();
  });

  it('renders each reason as a testID item', () => {
    const reasons = ['Схожа аудиторія', 'Суміжна ніша', 'Той самий регіон'];
    render(<MatchScoreBreakdown score={80} reasons={reasons} />);

    expect(screen.getByTestId('item-score-0')).toBeTruthy();
    expect(screen.getByTestId('item-score-1')).toBeTruthy();
    expect(screen.getByTestId('item-score-2')).toBeTruthy();
  });

  it('renders the correct reason text inside each item', () => {
    const reasons = ['Схожа аудиторія', 'Суміжна ніша'];
    render(<MatchScoreBreakdown score={80} reasons={reasons} />);

    expect(screen.getByText('Схожа аудиторія')).toBeTruthy();
    expect(screen.getByText('Суміжна ніша')).toBeTruthy();
  });

  it('does not render any reason items when reasons array is empty', () => {
    render(<MatchScoreBreakdown score={60} reasons={[]} />);

    expect(screen.queryByTestId('item-score-0')).toBeNull();
  });

  it('renders exactly as many items as reasons provided', () => {
    const reasons = ['Перша причина', 'Друга причина', 'Третя причина', 'Четверта причина'];
    render(<MatchScoreBreakdown score={55} reasons={reasons} />);

    reasons.forEach((_, idx) => {
      expect(screen.getByTestId(`item-score-${idx}`)).toBeTruthy();
    });
    // No item beyond the last index
    expect(screen.queryByTestId(`item-score-${reasons.length}`)).toBeNull();
  });

  describe('score thresholds', () => {
    it('renders without error for a high score (>=70)', () => {
      render(<MatchScoreBreakdown score={95} reasons={['Топ збіг']} />);
      expect(screen.getByTestId('section-score-breakdown')).toBeTruthy();
      expect(screen.getByText('95')).toBeTruthy();
    });

    it('renders without error for a medium score (50–69)', () => {
      render(<MatchScoreBreakdown score={60} reasons={['Середній збіг']} />);
      expect(screen.getByTestId('section-score-breakdown')).toBeTruthy();
      expect(screen.getByText('60')).toBeTruthy();
    });

    it('renders without error for a low score (<50)', () => {
      render(<MatchScoreBreakdown score={30} reasons={[]} />);
      expect(screen.getByTestId('section-score-breakdown')).toBeTruthy();
      expect(screen.getByText('30')).toBeTruthy();
    });

    it('renders without error for a boundary score of exactly 70', () => {
      render(<MatchScoreBreakdown score={70} reasons={[]} />);
      expect(screen.getByText('70')).toBeTruthy();
    });

    it('renders without error for a boundary score of exactly 50', () => {
      render(<MatchScoreBreakdown score={50} reasons={[]} />);
      expect(screen.getByText('50')).toBeTruthy();
    });
  });
});
