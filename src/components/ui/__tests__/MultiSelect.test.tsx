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
    const { getByText } = render(
      <MultiSelect options={OPTIONS} value={[]} onValueChange={jest.fn()} />,
    );
    expect(getByText('Red')).toBeTruthy();
    expect(getByText('Green')).toBeTruthy();
    expect(getByText('Blue')).toBeTruthy();
  });

  it('toggles selection on press', () => {
    const onValueChange = jest.fn();
    const { getByText } = render(
      <MultiSelect options={OPTIONS} value={[]} onValueChange={onValueChange} />,
    );
    fireEvent.press(getByText('Red'));
    expect(onValueChange).toHaveBeenCalledWith(['red']);
  });

  it('deselects when pressed again', () => {
    const onValueChange = jest.fn();
    const { getByText } = render(
      <MultiSelect options={OPTIONS} value={['red']} onValueChange={onValueChange} />,
    );
    fireEvent.press(getByText('Red'));
    expect(onValueChange).toHaveBeenCalledWith([]);
  });

  it('respects maxSelection — does not add beyond limit', () => {
    const onValueChange = jest.fn();
    const { getByText } = render(
      <MultiSelect
        options={OPTIONS}
        value={['red', 'green']}
        onValueChange={onValueChange}
        maxSelection={2}
      />,
    );
    // Blue is not selected and max is reached — pressing should do nothing
    fireEvent.press(getByText('Blue'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('shows error message', () => {
    const { getByText } = render(
      <MultiSelect
        options={OPTIONS}
        value={[]}
        onValueChange={jest.fn()}
        error="Please select at least one"
      />,
    );
    expect(getByText('Please select at least one')).toBeTruthy();
  });
});
