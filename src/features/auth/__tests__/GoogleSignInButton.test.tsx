import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';

describe('GoogleSignInButton', () => {
  it('renders the button with testID "button-google-signin"', () => {
    render(<GoogleSignInButton onPress={jest.fn()} />);
    expect(screen.getByTestId('button-google-signin')).toBeTruthy();
  });

  it('renders the label with testID "text-google-label" when not loading', () => {
    render(<GoogleSignInButton onPress={jest.fn()} />);
    expect(screen.getByTestId('text-google-label')).toBeTruthy();
  });

  it('does not render the text label when loading is true', () => {
    render(<GoogleSignInButton onPress={jest.fn()} loading={true} />);
    expect(screen.queryByTestId('text-google-label')).toBeNull();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<GoogleSignInButton onPress={onPress} />);
    fireEvent.press(screen.getByTestId('button-google-signin'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled and does not fire onPress when loading is true', () => {
    const onPress = jest.fn();
    render(<GoogleSignInButton onPress={onPress} loading={true} />);
    fireEvent.press(screen.getByTestId('button-google-signin'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders with mode "signUp" without errors', () => {
    render(<GoogleSignInButton onPress={jest.fn()} mode="signUp" />);
    expect(screen.getByTestId('button-google-signin')).toBeTruthy();
    expect(screen.getByTestId('text-google-label')).toBeTruthy();
  });

  it('renders with mode "signIn" by default without errors', () => {
    render(<GoogleSignInButton onPress={jest.fn()} />);
    expect(screen.getByTestId('button-google-signin')).toBeTruthy();
  });
});
