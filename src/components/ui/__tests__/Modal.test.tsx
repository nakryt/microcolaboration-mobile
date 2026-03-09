import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Modal } from '../Modal';

describe('Modal', () => {
  it('renders children when visible', () => {
    const { getByText } = render(
      <Modal visible={true} onClose={jest.fn()}>
        <Text>Modal content</Text>
      </Modal>,
    );
    expect(getByText('Modal content')).toBeTruthy();
  });

  it('renders title when provided', () => {
    const { getByText } = render(
      <Modal visible={true} onClose={jest.fn()} title="My Modal">
        <Text>Content</Text>
      </Modal>,
    );
    expect(getByText('My Modal')).toBeTruthy();
  });

  it('calls onClose when close button pressed', () => {
    const onClose = jest.fn();
    const { getByRole } = render(
      <Modal visible={true} onClose={onClose} title="My Modal">
        <Text>Content</Text>
      </Modal>,
    );
    fireEvent.press(getByRole('button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render children when not visible', () => {
    const { queryByText } = render(
      <Modal visible={false} onClose={jest.fn()}>
        <Text>Hidden content</Text>
      </Modal>,
    );
    expect(queryByText('Hidden content')).toBeNull();
  });
});
