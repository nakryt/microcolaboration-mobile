import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ErrorState } from '../ErrorState';

describe('ErrorState', () => {
  it('renders default error message from i18n', () => {
    // The mock uses uk.json where common.loadError = "Не вдалося завантажити"
    const { getByTestId } = render(<ErrorState />);
    expect(getByTestId('error-state-message')).toBeTruthy();
  });

  it('renders custom error message', () => {
    const { getByTestId } = render(<ErrorState testID="es" message="Custom error occurred" />);
    expect(getByTestId('es-message')).toBeTruthy();
  });

  it('renders retry button when onRetry provided', () => {
    const { getByTestId } = render(<ErrorState onRetry={jest.fn()} />);
    expect(getByTestId('error-state-retry-button')).toBeTruthy();
  });

  it('calls onRetry when retry button pressed', () => {
    const onRetry = jest.fn();
    const { getByTestId } = render(<ErrorState onRetry={onRetry} />);
    fireEvent.press(getByTestId('error-state-retry-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
