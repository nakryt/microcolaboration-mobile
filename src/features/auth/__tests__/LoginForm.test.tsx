import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { LoginForm } from '../components/LoginForm';

const mockOnSubmit = jest.fn();
const defaultProps = { onSubmit: mockOnSubmit, isLoading: false };

describe('LoginForm', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders email and password fields', () => {
    render(<LoginForm {...defaultProps} />);
    expect(screen.getByPlaceholderText('your@email.com')).toBeTruthy();
    expect(screen.getByPlaceholderText('Введіть пароль')).toBeTruthy();
  });

  it('shows validation errors on empty submit', async () => {
    render(<LoginForm {...defaultProps} />);
    await act(async () => { fireEvent.press(screen.getByRole('button', { name: 'Увійти' })); });
    await waitFor(() => {
      expect(screen.getByText(/email обовʼязковий/i)).toBeTruthy();
    });
  });

  it('shows password error for short password', async () => {
    render(<LoginForm {...defaultProps} />);
    fireEvent.changeText(screen.getByPlaceholderText('your@email.com'), 'test@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('Введіть пароль'), '123');
    await act(async () => { fireEvent.press(screen.getByRole('button', { name: 'Увійти' })); });
    await waitFor(() => {
      expect(screen.getByText(/мінімум 8/i)).toBeTruthy();
    });
  });

  it('calls onSubmit with valid credentials', async () => {
    render(<LoginForm {...defaultProps} />);
    fireEvent.changeText(screen.getByPlaceholderText('your@email.com'), 'test@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('Введіть пароль'), 'Password1');
    await act(async () => { fireEvent.press(screen.getByRole('button', { name: 'Увійти' })); });
    expect(mockOnSubmit).toHaveBeenCalled();
    expect(mockOnSubmit.mock.calls[0][0]).toEqual({ email: 'test@example.com', password: 'Password1' });
  });

  it('displays apiError when provided', () => {
    render(<LoginForm {...defaultProps} apiError="Невірний email або пароль" />);
    expect(screen.getByText('Невірний email або пароль')).toBeTruthy();
  });

  it('disables the submit button while loading', () => {
    render(<LoginForm {...defaultProps} isLoading={true} />);
    const button = screen.getByRole('button', { name: 'Увійти' });
    expect(button.props.accessibilityState?.disabled).toBe(true);
  });
});
