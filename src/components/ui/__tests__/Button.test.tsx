import React from 'react';
import { Text } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Button } from '../Button';

describe('Button', () => {
  it('renders with string children', () => {
    render(<Button>Натиснути</Button>);
    expect(screen.getByText('Натиснути')).toBeTruthy();
  });

  it('renders with ReactNode children (icon)', () => {
    render(
      <Button accessibilityLabel="Іконка">
        <Text>🔔</Text>
      </Button>,
    );
    expect(screen.getByLabelText('Іконка')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<Button onPress={onPress}>Клік</Button>);
    fireEvent.press(screen.getByRole('button', { name: 'Клік' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    render(<Button onPress={onPress} disabled>Вимкнено</Button>);
    fireEvent.press(screen.getByRole('button', { name: 'Вимкнено' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('does not call onPress when loading', () => {
    const onPress = jest.fn();
    render(<Button onPress={onPress} loading>Завантаження</Button>);
    fireEvent.press(screen.getByLabelText('Завантаження'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
