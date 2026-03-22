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
    const { getByTestId } = render(
      <Select
        testID="sel"
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose a fruit"
      />,
    );
    expect(getByTestId('sel-trigger')).toBeTruthy();
  });

  it('opens modal on press', () => {
    const { getByTestId } = render(
      <Select
        testID="sel"
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose a fruit"
      />,
    );
    fireEvent.press(getByTestId('sel-trigger'));
    // Options should now be visible in modal
    expect(getByTestId('sel-option-apple')).toBeTruthy();
    expect(getByTestId('sel-option-banana')).toBeTruthy();
  });

  it('selects option and calls onValueChange', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <Select
        testID="sel"
        options={OPTIONS}
        value={null}
        onValueChange={onValueChange}
        placeholder="Choose a fruit"
      />,
    );
    fireEvent.press(getByTestId('sel-trigger'));
    fireEvent.press(getByTestId('sel-option-banana'));
    expect(onValueChange).toHaveBeenCalledWith('banana');
  });

  it('shows error message', () => {
    const { getByText } = render(
      <Select
        testID="sel"
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        error="Selection required"
      />,
    );
    // Error text is a content assertion — acceptable use of getByText
    expect(getByText('Selection required')).toBeTruthy();
  });

  it('does not open modal when disabled', () => {
    const { getByTestId, queryByTestId } = render(
      <Select
        testID="sel"
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose"
        disabled
      />,
    );
    fireEvent.press(getByTestId('sel-trigger'));
    // Options should not appear because modal did not open
    expect(queryByTestId('sel-option-apple')).toBeNull();
  });

  it('reflects disabled in accessibilityState', () => {
    const { getByTestId } = render(
      <Select
        testID="sel"
        options={OPTIONS}
        value={null}
        onValueChange={jest.fn()}
        placeholder="Choose"
        accessibilityLabel="Fruit picker"
        disabled
      />,
    );
    expect(getByTestId('sel-trigger').props.accessibilityState.disabled).toBe(true);
  });
});
