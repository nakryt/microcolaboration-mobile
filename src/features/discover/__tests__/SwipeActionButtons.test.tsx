import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SwipeActionButtons } from '../components/SwipeActionButtons';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('SwipeActionButtons', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the pass (left) button', () => {
      const { getByTestId } = render(<SwipeActionButtons onSwipe={jest.fn()} />);
      expect(getByTestId('button-swipe-pass')).toBeTruthy();
    });

    it('renders the like (right) button', () => {
      const { getByTestId } = render(<SwipeActionButtons onSwipe={jest.fn()} />);
      expect(getByTestId('button-swipe-like')).toBeTruthy();
    });

    it('renders the super-like button', () => {
      const { getByTestId } = render(<SwipeActionButtons onSwipe={jest.fn()} />);
      expect(getByTestId('button-swipe-super')).toBeTruthy();
    });

    it('all three buttons are enabled by default', () => {
      const { getByTestId } = render(<SwipeActionButtons onSwipe={jest.fn()} />);
      expect(getByTestId('button-swipe-pass').props.accessibilityState?.disabled).toBeFalsy();
      expect(getByTestId('button-swipe-like').props.accessibilityState?.disabled).toBeFalsy();
      expect(getByTestId('button-swipe-super').props.accessibilityState?.disabled).toBeFalsy();
    });

    it('all three buttons are disabled when disabled prop is true', () => {
      const { getByTestId } = render(<SwipeActionButtons onSwipe={jest.fn()} disabled />);
      expect(getByTestId('button-swipe-pass').props.accessibilityState?.disabled).toBe(true);
      expect(getByTestId('button-swipe-like').props.accessibilityState?.disabled).toBe(true);
      expect(getByTestId('button-swipe-super').props.accessibilityState?.disabled).toBe(true);
    });
  });

  describe('interaction', () => {
    it('calls onSwipe with LEFT when pass button is pressed', () => {
      const onSwipe = jest.fn();
      const { getByTestId } = render(<SwipeActionButtons onSwipe={onSwipe} />);
      fireEvent.press(getByTestId('button-swipe-pass'));
      expect(onSwipe).toHaveBeenCalledWith('LEFT');
    });

    it('calls onSwipe with RIGHT when like button is pressed', () => {
      const onSwipe = jest.fn();
      const { getByTestId } = render(<SwipeActionButtons onSwipe={onSwipe} />);
      fireEvent.press(getByTestId('button-swipe-like'));
      expect(onSwipe).toHaveBeenCalledWith('RIGHT');
    });

    it('calls onSwipe with SUPER when super-like button is pressed', () => {
      const onSwipe = jest.fn();
      const { getByTestId } = render(<SwipeActionButtons onSwipe={onSwipe} />);
      fireEvent.press(getByTestId('button-swipe-super'));
      expect(onSwipe).toHaveBeenCalledWith('SUPER');
    });

    it('does not call onSwipe when disabled', () => {
      const onSwipe = jest.fn();
      const { getByTestId } = render(<SwipeActionButtons onSwipe={onSwipe} disabled />);
      fireEvent.press(getByTestId('button-swipe-pass'));
      fireEvent.press(getByTestId('button-swipe-like'));
      fireEvent.press(getByTestId('button-swipe-super'));
      expect(onSwipe).not.toHaveBeenCalled();
    });
  });
});
