jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

import React from 'react';
import { render, act } from '@testing-library/react-native';
import { Toast } from '../Toast';
import { useToastStore } from '@/stores/useToastStore';

beforeEach(() => {
  useToastStore.setState({ toasts: [], timers: {} });
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
  useToastStore.setState({ toasts: [], timers: {} });
});

describe('Toast', () => {
  it('renders nothing when there are no toasts', () => {
    const { toJSON } = render(<Toast />);
    expect(toJSON()).toBeNull();
  });

  it('renders toast message from store', () => {
    act(() => {
      useToastStore.getState().show('Operation successful', 'success');
    });

    const { getByText } = render(<Toast />);
    expect(getByText('Operation successful')).toBeTruthy();
  });

  it('renders multiple toasts', () => {
    act(() => {
      useToastStore.getState().show('First message', 'info');
      useToastStore.getState().show('Second message', 'error');
    });

    const { getByText } = render(<Toast />);
    expect(getByText('First message')).toBeTruthy();
    expect(getByText('Second message')).toBeTruthy();
  });

  it('renders error toast', () => {
    act(() => {
      useToastStore.getState().show('Something went wrong', 'error');
    });

    const { getByText } = render(<Toast />);
    expect(getByText('Something went wrong')).toBeTruthy();
  });
});
