import React from 'react';
import { Text } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Button } from '../Button';

describe('Button', () => {
  it('renders with string children', () => {
    render(<Button testID="btn">Натиснути</Button>);
    expect(screen.getByTestId('btn-label')).toBeTruthy();
  });

  it('renders with ReactNode children (icon)', () => {
    render(
      <Button testID="btn-icon" accessibilityLabel="Іконка">
        <Text>🔔</Text>
      </Button>,
    );
    expect(screen.getByTestId('btn-icon')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<Button testID="btn-click" onPress={onPress}>Клік</Button>);
    fireEvent.press(screen.getByTestId('btn-click'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    render(<Button testID="btn-disabled" onPress={onPress} disabled>Вимкнено</Button>);
    fireEvent.press(screen.getByTestId('btn-disabled'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('does not call onPress when loading', () => {
    const onPress = jest.fn();
    render(<Button testID="btn-loading" onPress={onPress} loading>Завантаження</Button>);
    fireEvent.press(screen.getByTestId('btn-loading'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows loading indicator when loading', () => {
    render(<Button testID="btn-spin" loading>Loading</Button>);
    expect(screen.getByTestId('btn-spin-loading-indicator')).toBeTruthy();
  });
});
