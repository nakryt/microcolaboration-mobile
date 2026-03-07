import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Checkbox } from '../Checkbox';

describe('Checkbox', () => {
  it('renders unchecked by default', () => {
    const { getByRole } = render(
      <Checkbox value={false} onValueChange={jest.fn()} accessibilityLabel="Accept terms" />,
    );
    const checkbox = getByRole('checkbox');
    expect(checkbox.props.accessibilityState.checked).toBe(false);
  });

  it('calls onValueChange with true when pressed while unchecked', () => {
    const onValueChange = jest.fn();
    const { getByRole } = render(
      <Checkbox value={false} onValueChange={onValueChange} accessibilityLabel="Accept terms" />,
    );
    fireEvent.press(getByRole('checkbox'));
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('renders with label', () => {
    const { getByText } = render(
      <Checkbox value={false} onValueChange={jest.fn()} label="Accept terms" />,
    );
    expect(getByText('Accept terms')).toBeTruthy();
  });

  it('has correct accessibilityRole', () => {
    const { getByRole } = render(
      <Checkbox value={true} onValueChange={jest.fn()} accessibilityLabel="Option" />,
    );
    expect(getByRole('checkbox')).toBeTruthy();
  });
});
