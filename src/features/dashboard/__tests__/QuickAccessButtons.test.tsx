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
    expect(screen.getByLabelText('dashboard.quickAccess.discover')).toBeTruthy();
    expect(screen.getByLabelText('dashboard.quickAccess.chat')).toBeTruthy();
    expect(screen.getByLabelText('dashboard.quickAccess.campaigns')).toBeTruthy();
  });

  it('navigates to discover tab when Discover button is pressed', () => {
    render(<QuickAccessButtons />);
    fireEvent.press(screen.getByLabelText('dashboard.quickAccess.discover'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/discover');
  });

  it('navigates to chat tab when Chat button is pressed', () => {
    render(<QuickAccessButtons />);
    fireEvent.press(screen.getByLabelText('dashboard.quickAccess.chat'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/chat');
  });

  it('navigates to campaigns when Campaigns button is pressed', () => {
    render(<QuickAccessButtons />);
    fireEvent.press(screen.getByLabelText('dashboard.quickAccess.campaigns'));
    expect(mockPush).toHaveBeenCalledWith('/campaigns');
  });
});
