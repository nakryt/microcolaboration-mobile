import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ErrorState } from '../ErrorState';

describe('ErrorState', () => {
  it('renders default error message from i18n', () => {
    // The mock uses uk.json where common.loadError = "Не вдалося завантажити"
    const { getByText } = render(<ErrorState />);
    expect(getByText('Не вдалося завантажити')).toBeTruthy();
  });

  it('renders custom error message', () => {
    const { getByText } = render(<ErrorState message="Custom error occurred" />);
    expect(getByText('Custom error occurred')).toBeTruthy();
  });

  it('renders retry button when onRetry provided', () => {
    const { getByRole } = render(<ErrorState onRetry={jest.fn()} />);
    expect(getByRole('button')).toBeTruthy();
  });

  it('calls onRetry when retry button pressed', () => {
    const onRetry = jest.fn();
    const { getByRole } = render(<ErrorState onRetry={onRetry} />);
    fireEvent.press(getByRole('button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
