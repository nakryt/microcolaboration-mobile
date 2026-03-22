import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Checkbox } from '../Checkbox';

describe('Checkbox', () => {
  it('renders unchecked by default', () => {
    const { getByTestId } = render(
      <Checkbox testID="cb" value={false} onValueChange={jest.fn()} accessibilityLabel="Accept terms" />,
    );
    expect(getByTestId('cb').props.accessibilityState.checked).toBe(false);
  });

  it('calls onValueChange with true when pressed while unchecked', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <Checkbox testID="cb" value={false} onValueChange={onValueChange} accessibilityLabel="Accept terms" />,
    );
    fireEvent.press(getByTestId('cb'));
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('renders with label', () => {
    const { getByText } = render(
      <Checkbox testID="cb" value={false} onValueChange={jest.fn()} label="Accept terms" />,
    );
    // Label text is a content assertion — acceptable use of getByText
    expect(getByText('Accept terms')).toBeTruthy();
  });

  it('has correct accessibilityRole', () => {
    const { getByRole } = render(
      <Checkbox testID="cb" value={true} onValueChange={jest.fn()} accessibilityLabel="Option" />,
    );
    // Keeping getByRole for semantic role assertion
    expect(getByRole('checkbox')).toBeTruthy();
  });

  it('does not call onValueChange when disabled', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <Checkbox testID="cb" value={false} onValueChange={onValueChange} accessibilityLabel="Accept" disabled />,
    );
    fireEvent.press(getByTestId('cb'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('reflects disabled in accessibilityState', () => {
    const { getByTestId } = render(
      <Checkbox testID="cb" value={false} onValueChange={jest.fn()} accessibilityLabel="Accept" disabled />,
    );
    expect(getByTestId('cb').props.accessibilityState.disabled).toBe(true);
  });
});
