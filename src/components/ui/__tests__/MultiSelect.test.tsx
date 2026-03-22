import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { MultiSelect } from '../MultiSelect';

const OPTIONS = [
  { label: 'Red', value: 'red' },
  { label: 'Green', value: 'green' },
  { label: 'Blue', value: 'blue' },
];

describe('MultiSelect', () => {
  it('renders all options as chips', () => {
    const { getByTestId } = render(
      <MultiSelect testID="ms" options={OPTIONS} value={[]} onValueChange={jest.fn()} />,
    );
    expect(getByTestId('ms-option-red')).toBeTruthy();
    expect(getByTestId('ms-option-green')).toBeTruthy();
    expect(getByTestId('ms-option-blue')).toBeTruthy();
  });

  it('toggles selection on press', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <MultiSelect testID="ms" options={OPTIONS} value={[]} onValueChange={onValueChange} />,
    );
    fireEvent.press(getByTestId('ms-option-red'));
    expect(onValueChange).toHaveBeenCalledWith(['red']);
  });

  it('deselects when pressed again', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <MultiSelect testID="ms" options={OPTIONS} value={['red']} onValueChange={onValueChange} />,
    );
    fireEvent.press(getByTestId('ms-option-red'));
    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it('respects maxSelection — does not add beyond limit', () => {
    const onValueChange = jest.fn();
    const { getByTestId } = render(
      <MultiSelect
        testID="ms"
        options={OPTIONS}
        value={['red', 'green']}
        onValueChange={onValueChange}
        maxSelection={2}
      />,
    );
    // Blue is not selected and max is reached — pressing should do nothing
    fireEvent.press(getByTestId('ms-option-blue'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shows error message', () => {
    const { getByText } = render(
      <MultiSelect
        testID="ms"
        options={OPTIONS}
        value={[]}
        onValueChange={jest.fn()}
        error="Please select at least one"
      />,
    );
    // Error message is content assertion — acceptable to use getByText
    expect(getByText('Please select at least one')).toBeTruthy();
  });
});
