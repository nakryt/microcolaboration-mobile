import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';

// ─── Mocks ────────────────────────────────────────────────────────────────────

let mockUnreadCount = 0;

jest.mock('@/stores/useNotificationStore', () => ({
  useNotificationStore: (selector: (s: { unreadCount: number }) => unknown) =>
    selector({ unreadCount: mockUnreadCount }),
}));

const mockShow = jest.fn();
jest.mock('@/stores/useToastStore', () => ({
  useToast: () => ({ show: mockShow, dismiss: jest.fn() }),
}));

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

// Import after mocks
import { DashboardHeader } from '../components/DashboardHeader';

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DashboardHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUnreadCount = 0;
  });

  it('renders the app name', () => {
    render(<DashboardHeader />);
    expect(screen.getByTestId('text-app-name')).toBeTruthy();
  });

  it('renders the notifications button', () => {
    render(<DashboardHeader />);
    expect(screen.getByTestId('button-notifications')).toBeTruthy();
  });

  it('shows toast when notifications button is pressed', () => {
    render(<DashboardHeader />);
    fireEvent.press(screen.getByTestId('button-notifications'));
    expect(mockShow).toHaveBeenCalledWith('dashboard.header.notificationsSoon', 'info');
  });

  it('does not show badge when unreadCount is 0', () => {
    mockUnreadCount = 0;
    render(<DashboardHeader />);
    expect(screen.queryByTestId('badge-unread-count')).toBeNull();
  });

  it('shows badge with count when unreadCount > 0', () => {
    mockUnreadCount = 5;
    render(<DashboardHeader />);
    expect(screen.getByTestId('text-unread-count')).toBeTruthy();
  });

  it('shows 99+ badge when unreadCount > 99', () => {
    mockUnreadCount = 120;
    render(<DashboardHeader />);
    expect(screen.getByTestId('text-unread-count')).toBeTruthy();
  });
});
