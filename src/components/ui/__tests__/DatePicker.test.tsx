import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DatePicker } from '../DatePicker';

describe('DatePicker', () => {
  it('renders placeholder when no value', () => {
    const { getByText } = render(
      <DatePicker value={null} onChange={jest.fn()} placeholder="Select date" />,
    );
    expect(getByText('Select date')).toBeTruthy();
  });

  it('renders formatted date when value is set', () => {
    const date = new Date(2024, 5, 15); // 15 June 2024
    const { getByText } = render(
      <DatePicker value={date} onChange={jest.fn()} />,
    );
    expect(getByText('15.06.2024')).toBeTruthy();
  });

  it('renders label when provided', () => {
    const { getByText } = render(
      <DatePicker value={null} onChange={jest.fn()} label="Date of birth" />,
    );
    expect(getByText('Date of birth')).toBeTruthy();
  });

  it('opens picker modal on press', () => {
    const { getByText, getAllByDisplayValue } = render(
      <DatePicker value={null} onChange={jest.fn()} />,
    );
    fireEvent.press(getByText('DD.MM.YYYY'));
    // Day, month, and year inputs are all empty when no value is set
    expect(getAllByDisplayValue('').length).toBeGreaterThanOrEqual(3);
  });

  it('seeds fields from current value when opened', () => {
    const date = new Date(2024, 2, 7); // 7 March 2024
    const { getByText, getAllByDisplayValue } = render(
      <DatePicker value={date} onChange={jest.fn()} />,
    );
    fireEvent.press(getByText('07.03.2024'));
    const fields = getAllByDisplayValue(/^(07|03|2024)$/);
    expect(fields.length).toBeGreaterThanOrEqual(3);
  });

  it('shows error prop', () => {
    const { getByText } = render(
      <DatePicker value={null} onChange={jest.fn()} error="Date is required" />,
    );
    expect(getByText('Date is required')).toBeTruthy();
  });

  it('does not open when disabled', () => {
    const { getByText, queryByText } = render(
      <DatePicker value={null} onChange={jest.fn()} disabled placeholder="Pick date" />,
    );
    fireEvent.press(getByText('Pick date'));
    // The modal confirm button should not appear (modal didn't open)
    expect(queryByText('datePicker.confirm')).toBeNull();
  });
});
