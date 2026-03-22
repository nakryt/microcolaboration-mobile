import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Modal } from '../Modal';

describe('Modal', () => {
  it('renders children when visible', () => {
    const { getByTestId } = render(
      <Modal testID="modal" visible={true} onClose={jest.fn()}>
        <Text>Modal content</Text>
      </Modal>,
    );
    expect(getByTestId('modal-content')).toBeTruthy();
  });

  it('renders title when provided', () => {
    const { getByTestId } = render(
      <Modal testID="modal" visible={true} onClose={jest.fn()} title="My Modal">
        <Text>Content</Text>
      </Modal>,
    );
    expect(getByTestId('modal-header-title')).toBeTruthy();
  });

  it('calls onClose when close button pressed', () => {
    const onClose = jest.fn();
    const { getByTestId } = render(
      <Modal testID="modal" visible={true} onClose={onClose} title="My Modal">
        <Text>Content</Text>
      </Modal>,
    );
    fireEvent.press(getByTestId('modal-header-close-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render children when not visible', () => {
    const { queryByTestId } = render(
      <Modal testID="modal" visible={false} onClose={jest.fn()}>
        <Text>Hidden content</Text>
      </Modal>,
    );
    expect(queryByTestId('modal-content')).toBeNull();
  });
});
