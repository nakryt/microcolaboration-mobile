import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { EmptyState } from '../EmptyState';

describe('EmptyState', () => {
  it('renders title and subtitle', () => {
    const { getByTestId } = render(
      <EmptyState
        testID="es"
        title="Nothing here"
        subtitle="Start by adding something"
      />,
    );
    expect(getByTestId('es-title')).toBeTruthy();
    expect(getByTestId('es-subtitle')).toBeTruthy();
  });

  it('renders action button when actionLabel provided', () => {
    const { getByTestId } = render(
      <EmptyState
        testID="es"
        title="Nothing here"
        actionLabel="Add item"
        onAction={jest.fn()}
      />,
    );
    expect(getByTestId('es-action-button')).toBeTruthy();
  });

  it('calls onAction when button pressed', () => {
    const onAction = jest.fn();
    const { getByTestId } = render(
      <EmptyState
        testID="es"
        title="Nothing here"
        actionLabel="Add item"
        onAction={onAction}
      />,
    );
    fireEvent.press(getByTestId('es-action-button'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
