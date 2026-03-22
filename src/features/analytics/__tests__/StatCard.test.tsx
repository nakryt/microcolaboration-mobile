import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatCard } from '../components/StatCard';

describe('StatCard', () => {
  it('renders the card container', () => {
    render(<StatCard label="Всього колаборацій" value={12} />);

    expect(screen.getByTestId('card-stat')).toBeTruthy();
  });

  it('renders value via text-stat-value testID', () => {
    render(<StatCard label="Всього колаборацій" value={12} />);

    expect(screen.getByTestId('text-stat-value')).toBeTruthy();
  });

  it('renders label via text-stat-label testID', () => {
    render(<StatCard label="Всього колаборацій" value={12} />);

    expect(screen.getByTestId('text-stat-label')).toBeTruthy();
  });

  it('renders string value', () => {
    render(<StatCard label="Дохід" value="$1,500" />);

    expect(screen.getByTestId('text-stat-value').props.children).toBe('$1,500');
  });

  it('renders numeric value', () => {
    render(<StatCard label="Всього колаборацій" value={12} />);

    expect(screen.getByTestId('text-stat-value').props.children).toBe(12);
  });

  it('renders suffix via text-stat-suffix testID when provided', () => {
    render(<StatCard label="Конверсії" value={8} suffix="4.2%" />);

    expect(screen.getByTestId('text-stat-suffix')).toBeTruthy();
  });

  it('suffix element shows provided suffix text', () => {
    render(<StatCard label="Конверсії" value={8} suffix="4.2%" />);

    expect(screen.getByTestId('text-stat-suffix').props.children).toBe('4.2%');
  });

  it('does not render text-stat-suffix when suffix is omitted', () => {
    render(<StatCard label="Партнери" value={5} />);

    expect(screen.queryByTestId('text-stat-suffix')).toBeNull();
  });

  it('renders zero value correctly', () => {
    render(<StatCard label="Активні" value={0} />);

    expect(screen.getByTestId('text-stat-value').props.children).toBe(0);
  });

  it('renders label text correctly', () => {
    render(<StatCard label="Конверсії" value={7} />);

    expect(screen.getByTestId('text-stat-label').props.children).toBe('Конверсії');
  });

  it('has correct accessibilityLabel without suffix', () => {
    render(<StatCard label="Конверсії" value={7} />);

    expect(screen.getByTestId('card-stat').props.accessibilityLabel).toBe('Конверсії: 7');
  });

  it('has correct accessibilityLabel with suffix', () => {
    render(<StatCard label="Конверсії" value={8} suffix="4.2%" />);

    expect(screen.getByTestId('card-stat').props.accessibilityLabel).toBe('Конверсії: 8 (4.2%)');
  });
});
