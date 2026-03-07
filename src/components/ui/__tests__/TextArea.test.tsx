import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TextArea } from '../TextArea';

describe('TextArea', () => {
  it('renders with label and placeholder', () => {
    const { getByText, getByPlaceholderText } = render(
      <TextArea
        value=""
        onChangeText={jest.fn()}
        label="Notes"
        placeholder="Enter notes..."
      />,
    );
    expect(getByText('Notes')).toBeTruthy();
    expect(getByPlaceholderText('Enter notes...')).toBeTruthy();
  });

  it('shows char count when maxLength and showCharCount are set', () => {
    const { getByText } = render(
      <TextArea
        value="Hello"
        onChangeText={jest.fn()}
        maxLength={100}
        showCharCount
      />,
    );
    expect(getByText('5/100')).toBeTruthy();
  });

  it('shows error message', () => {
    const { getByText } = render(
      <TextArea
        value=""
        onChangeText={jest.fn()}
        error="This field is required"
      />,
    );
    expect(getByText('This field is required')).toBeTruthy();
  });

  it('calls onChangeText when text changes', () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText } = render(
      <TextArea
        value=""
        onChangeText={onChangeText}
        placeholder="Type here"
      />,
    );
    fireEvent.changeText(getByPlaceholderText('Type here'), 'new text');
    expect(onChangeText).toHaveBeenCalledWith('new text');
  });
});
