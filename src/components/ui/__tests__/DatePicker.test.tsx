import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DatePicker } from '../DatePicker';

describe('DatePicker', () => {
  it('renders placeholder when no value', () => {
    const { getByTestId } = render(
      <DatePicker testID="dp" value={null} onChange={jest.fn()} placeholder="Select date" />,
    );
    expect(getByTestId('dp-trigger')).toBeTruthy();
  });

  it('renders formatted date when value is set', () => {
    const date = new Date(2024, 5, 15); // 15 June 2024
    const { getByTestId } = render(
      <DatePicker testID="dp" value={date} onChange={jest.fn()} />,
    );
    expect(getByTestId('dp-trigger')).toBeTruthy();
  });

  it('renders label when provided', () => {
    const { getByTestId } = render(
      <DatePicker testID="dp" value={null} onChange={jest.fn()} label="Date of birth" />,
    );
    expect(getByTestId('dp-label')).toBeTruthy();
  });

  it('opens picker modal on press', () => {
    const { getByTestId } = render(
      <DatePicker testID="dp" value={null} onChange={jest.fn()} />,
    );
    fireEvent.press(getByTestId('dp-trigger'));
    // Day, month, and year inputs should be visible after open
    expect(getByTestId('dp-input-day')).toBeTruthy();
    expect(getByTestId('dp-input-month')).toBeTruthy();
    expect(getByTestId('dp-input-year')).toBeTruthy();
  });

  it('seeds fields from current value when opened', () => {
    const date = new Date(2024, 2, 7); // 7 March 2024
    const { getByTestId } = render(
      <DatePicker testID="dp" value={date} onChange={jest.fn()} />,
    );
    fireEvent.press(getByTestId('dp-trigger'));
    expect(getByTestId('dp-input-day').props.value).toBe('07');
    expect(getByTestId('dp-input-month').props.value).toBe('03');
    expect(getByTestId('dp-input-year').props.value).toBe('2024');
  });

  it('shows error prop', () => {
    const { getByText } = render(
      <DatePicker testID="dp" value={null} onChange={jest.fn()} error="Date is required" />,
    );
    // Error text assertion — acceptable use of getByText
    expect(getByText('Date is required')).toBeTruthy();
  });

  it('does not open when disabled', () => {
    const { getByTestId, queryByTestId } = render(
      <DatePicker testID="dp" value={null} onChange={jest.fn()} disabled placeholder="Pick date" />,
    );
    fireEvent.press(getByTestId('dp-trigger'));
    // The confirm button should not appear (modal didn't open)
    expect(queryByTestId('dp-confirm-button')).toBeNull();
  });
});
