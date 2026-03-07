import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { EmptyState } from '../EmptyState';

describe('EmptyState', () => {
  it('renders title and subtitle', () => {
    const { getByText } = render(
      <EmptyState
        title="Nothing here"
        subtitle="Start by adding something"
      />,
    );
    expect(getByText('Nothing here')).toBeTruthy();
    expect(getByText('Start by adding something')).toBeTruthy();
  });

  it('renders action button when actionLabel provided', () => {
    const { getByText } = render(
      <EmptyState
        title="Nothing here"
        actionLabel="Add item"
        onAction={jest.fn()}
      />,
    );
    expect(getByText('Add item')).toBeTruthy();
  });

  it('calls onAction when button pressed', () => {
    const onAction = jest.fn();
    const { getByText } = render(
      <EmptyState
        title="Nothing here"
        actionLabel="Add item"
        onAction={onAction}
      />,
    );
    fireEvent.press(getByText('Add item'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
