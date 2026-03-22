import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TextArea } from '../TextArea';

describe('TextArea', () => {
  it('renders with label and input', () => {
    const { getByTestId } = render(
      <TextArea
        testID="ta"
        value=""
        onChangeText={jest.fn()}
        label="Notes"
        placeholder="Enter notes..."
      />,
    );
    expect(getByTestId('ta-label')).toBeTruthy();
    expect(getByTestId('ta-input')).toBeTruthy();
  });

  it('shows char count when maxLength and showCharCount are set', () => {
    const { getByText } = render(
      <TextArea
        testID="ta"
        value="Hello"
        onChangeText={jest.fn()}
        maxLength={100}
        showCharCount
      />,
    );
    // Char count is a content assertion — acceptable use of getByText
    expect(getByText('5/100')).toBeTruthy();
  });

  it('shows error message', () => {
    const { getByText } = render(
      <TextArea
        testID="ta"
        value=""
        onChangeText={jest.fn()}
        error="This field is required"
      />,
    );
    // Error text is a content assertion — acceptable use of getByText
    expect(getByText('This field is required')).toBeTruthy();
  });

  it('calls onChangeText when text changes', () => {
    const onChangeText = jest.fn();
    const { getByTestId } = render(
      <TextArea
        testID="ta"
        value=""
        onChangeText={onChangeText}
        placeholder="Type here"
      />,
    );
    fireEvent.changeText(getByTestId('ta-input'), 'new text');
    expect(onChangeText).toHaveBeenCalledWith('new text');
  });
});
