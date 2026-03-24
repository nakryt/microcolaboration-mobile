import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ChatHeader } from '../components/ChatHeader';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('expo-image', () => ({
  Image: 'Image',
}));

jest.mock('@/shared/lib/images', () => ({
  isSafeImageUrl: (url: string | null) => url?.startsWith('https://') ?? false,
}));

jest.mock('@/shared/constants/images', () => ({
  DEFAULT_BLURHASH: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj',
}));

jest.mock('@/components/ui/BackButton', () => ({
  BackButton: ({ onPress, testID }: { onPress: () => void; testID?: string }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pressable } = require('react-native');
    return <Pressable onPress={onPress} testID={testID} />;
  },
}));

// ─── Tests ────────────────────────────────────────────────────────────────────

const PARTNER = { name: 'Roastery Café', logoUrl: 'https://example.com/logo.png' };

describe('ChatHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the header-chat container', () => {
      const { getByTestId } = render(
        <ChatHeader partner={PARTNER} isConnected onBack={jest.fn()} />,
      );
      expect(getByTestId('header-chat')).toBeTruthy();
    });

    it('renders the back button', () => {
      const { getByTestId } = render(
        <ChatHeader partner={PARTNER} isConnected onBack={jest.fn()} />,
      );
      expect(getByTestId('button-back')).toBeTruthy();
    });

    it('renders the partner name text', () => {
      const { getByTestId } = render(
        <ChatHeader partner={PARTNER} isConnected onBack={jest.fn()} />,
      );
      expect(getByTestId('text-partner-name').props.children).toBe('Roastery Café');
    });

    it('renders without crashing when logoUrl is null', () => {
      const { getByTestId } = render(
        <ChatHeader partner={{ name: 'Partner', logoUrl: null }} isConnected={false} onBack={jest.fn()} />,
      );
      expect(getByTestId('header-chat')).toBeTruthy();
    });

    it('renders connected state', () => {
      const { getByTestId } = render(
        <ChatHeader partner={PARTNER} isConnected onBack={jest.fn()} />,
      );
      expect(getByTestId('header-chat')).toBeTruthy();
    });

    it('renders disconnected state', () => {
      const { getByTestId } = render(
        <ChatHeader partner={PARTNER} isConnected={false} onBack={jest.fn()} />,
      );
      expect(getByTestId('header-chat')).toBeTruthy();
    });
  });

  describe('interaction', () => {
    it('calls onBack when the back button is pressed', () => {
      const onBack = jest.fn();
      const { getByTestId } = render(
        <ChatHeader partner={PARTNER} isConnected onBack={onBack} />,
      );
      fireEvent.press(getByTestId('button-back'));
      expect(onBack).toHaveBeenCalledTimes(1);
    });
  });
});
