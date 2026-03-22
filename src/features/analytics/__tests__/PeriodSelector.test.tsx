import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PeriodSelector } from '../components/PeriodSelector';

describe('PeriodSelector', () => {
  it('renders the 30-day button', () => {
    render(<PeriodSelector value={30} onChange={jest.fn()} />);

    expect(screen.getByTestId('button-period-30')).toBeTruthy();
  });

  it('renders the 90-day button', () => {
    render(<PeriodSelector value={30} onChange={jest.fn()} />);

    expect(screen.getByTestId('button-period-90')).toBeTruthy();
  });

  it('marks the 30-day button as selected when value is 30', () => {
    render(<PeriodSelector value={30} onChange={jest.fn()} />);

    expect(screen.getByTestId('button-period-30').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true }),
    );
    expect(screen.getByTestId('button-period-90').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: false }),
    );
  });

  it('marks the 90-day button as selected when value is 90', () => {
    render(<PeriodSelector value={90} onChange={jest.fn()} />);

    expect(screen.getByTestId('button-period-90').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true }),
    );
    expect(screen.getByTestId('button-period-30').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: false }),
    );
  });

  it('calls onChange with 90 when the 90-day button is pressed', () => {
    const onChange = jest.fn();
    render(<PeriodSelector value={30} onChange={onChange} />);

    fireEvent.press(screen.getByTestId('button-period-90'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(90);
  });

  it('calls onChange with 30 when the 30-day button is pressed', () => {
    const onChange = jest.fn();
    render(<PeriodSelector value={90} onChange={onChange} />);

    fireEvent.press(screen.getByTestId('button-period-30'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(30);
  });

  it('calls onChange when pressing the already-active period (parent decides to ignore)', () => {
    const onChange = jest.fn();
    render(<PeriodSelector value={30} onChange={onChange} />);

    fireEvent.press(screen.getByTestId('button-period-30'));

    expect(onChange).toHaveBeenCalledWith(30);
  });
});
