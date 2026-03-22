import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { RegisterForm } from '../components/RegisterForm';

const mockOnSubmit = jest.fn();
const defaultProps = { onSubmit: mockOnSubmit, isLoading: false };

describe('RegisterForm', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders name, email, password, confirmPassword fields', () => {
    render(<RegisterForm {...defaultProps} />);
    expect(screen.getByTestId('input-name')).toBeTruthy();
    expect(screen.getByTestId('input-email')).toBeTruthy();
    expect(screen.getByTestId('input-password')).toBeTruthy();
    expect(screen.getByTestId('input-confirm-password')).toBeTruthy();
  });

  it('shows error when passwords do not match', async () => {
    render(<RegisterForm {...defaultProps} />);
    fireEvent.changeText(screen.getByTestId('input-email'), 'user@test.com');
    fireEvent.changeText(screen.getByTestId('input-password'), 'Password1');
    fireEvent.changeText(screen.getByTestId('input-confirm-password'), 'Password2');
    await act(async () => {
      fireEvent.press(screen.getByTestId('button-submit'));
    });
    await waitFor(() => {
      expect(screen.getByText(/Паролі не збігаються/i)).toBeTruthy();
    });
  });

  it('calls onSubmit with valid data', async () => {
    render(<RegisterForm {...defaultProps} />);
    fireEvent.changeText(screen.getByTestId('input-email'), 'user@test.com');
    fireEvent.changeText(screen.getByTestId('input-password'), 'Password1');
    fireEvent.changeText(screen.getByTestId('input-confirm-password'), 'Password1');
    await act(async () => {
      fireEvent.press(screen.getByTestId('button-submit'));
    });
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
      expect(mockOnSubmit.mock.calls[0][0]).toMatchObject({
        email: 'user@test.com',
        password: 'Password1',
      });
    });
  });

  it('displays apiError when provided', () => {
    render(<RegisterForm {...defaultProps} apiError="Email вже використовується" />);
    expect(screen.getByTestId('text-api-error')).toBeTruthy();
    expect(screen.getByText('Email вже використовується')).toBeTruthy();
  });

  it('disables submit button while loading', () => {
    render(<RegisterForm {...defaultProps} isLoading={true} />);
    const btn = screen.getByTestId('button-submit');
    expect(btn.props.accessibilityState?.disabled).toBe(true);
  });

  it('shows password strength indicator when password typed', async () => {
    render(<RegisterForm {...defaultProps} />);
    fireEvent.changeText(screen.getByTestId('input-password'), 'weak');
    await waitFor(() => {
      expect(screen.getByText(/слабкий пароль/i)).toBeTruthy();
    });
  });
});
