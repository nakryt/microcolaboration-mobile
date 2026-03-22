import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

// Import after mocks
import { QuickAccessButtons } from '../components/QuickAccessButtons';

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('QuickAccessButtons', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders all three quick access buttons', () => {
    render(<QuickAccessButtons />);
    expect(screen.getByTestId('button-quick-discover')).toBeTruthy();
    expect(screen.getByTestId('button-quick-chat')).toBeTruthy();
    expect(screen.getByTestId('button-quick-campaigns')).toBeTruthy();
  });

  it('navigates to discover tab when Discover button is pressed', () => {
    render(<QuickAccessButtons />);
    fireEvent.press(screen.getByTestId('button-quick-discover'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/discover');
  });

  it('navigates to chat tab when Chat button is pressed', () => {
    render(<QuickAccessButtons />);
    fireEvent.press(screen.getByTestId('button-quick-chat'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/chat');
  });

  it('navigates to campaigns when Campaigns button is pressed', () => {
    render(<QuickAccessButtons />);
    fireEvent.press(screen.getByTestId('button-quick-campaigns'));
    expect(mockPush).toHaveBeenCalledWith('/campaigns');
  });
});
