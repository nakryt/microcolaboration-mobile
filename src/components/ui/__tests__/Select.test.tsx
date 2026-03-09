import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Select } from '../Select';

const OPTIONS = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
];

describe('Select', () => {
  it('renders trigger with placeholder', () => {
    const { getByText } = render(
      <Select
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose a fruit"
      />,
    );
    expect(getByText('Choose a fruit')).toBeTruthy();
  });

  it('opens modal on press', () => {
    const { getByText, getAllByText } = render(
      <Select
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose a fruit"
      />,
    );
    fireEvent.press(getByText('Choose a fruit'));
    // Options should now be visible in modal
    expect(getByText('Apple')).toBeTruthy();
    expect(getByText('Banana')).toBeTruthy();
  });

  it('selects option and calls onValueChange', () => {
    const onValueChange = jest.fn();
    const { getByText } = render(
      <Select
        options={OPTIONS}
        value={null}
        onValueChange={onValueChange}
        placeholder="Choose a fruit"
      />,
    );
    fireEvent.press(getByText('Choose a fruit'));
    fireEvent.press(getByText('Banana'));
    expect(onValueChange).toHaveBeenCalledWith('banana');
  });

  it('shows error message', () => {
    const { getByText } = render(
      <Select
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        error="Selection required"
      />,
    );
    expect(getByText('Selection required')).toBeTruthy();
  });

  it('does not open modal when disabled', () => {
    const { getByText, queryByText } = render(
      <Select
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose"
        disabled
      />,
    );
    fireEvent.press(getByText('Choose'));
    // Options should not appear because modal did not open
    expect(queryByText('Apple')).toBeNull();
  });

  it('reflects disabled in accessibilityState', () => {
    const { getByRole } = render(
      <Select
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose"
        accessibilityLabel="Fruit picker"
        disabled
      />,
    );
    expect(getByRole('combobox').props.accessibilityState.disabled).toBe(true);
  });
});
