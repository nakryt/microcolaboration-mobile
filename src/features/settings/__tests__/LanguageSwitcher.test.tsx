import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { LanguageSwitcher } from '@/features/settings/components/LanguageSwitcher';
import { SUPPORTED_LANGUAGES } from '@/stores/useLanguageStore';

// ─── Mock useLanguageStore ───────────────────────────────────────────────────

const mockSetLanguage = jest.fn();
let mockLanguage = 'uk';

jest.mock('@/stores/useLanguageStore', () => {
  const actual = jest.requireActual('@/stores/useLanguageStore') as typeof import('@/stores/useLanguageStore');
  return {
    ...actual,
    useLanguageStore: () => ({
      language: mockLanguage,
      setLanguage: mockSetLanguage,
    }),
  };
});

// ─── Mock mmkvStorage / i18n to prevent side-effects ───────────────────────

jest.mock('@/shared/lib/storage', () => ({
  mmkvStorage: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() },
  getMMKV: jest.fn(() => null),
}));

jest.mock('@/shared/i18n', () => ({
  __esModule: true,
  default: { language: 'uk', changeLanguage: jest.fn() },
}));

// ─── Helper — open the modal ─────────────────────────────────────────────────

function openModal() {
  // The trigger Pressable has the accessibility label from t('settings.language')
  // but we target it by its position as the first pressable in the tree.
  // The component renders a trigger Pressable first, then the Modal.
  const trigger = screen.UNSAFE_getAllByType(
    require('react-native').Pressable,
  )[0];
  fireEvent.press(trigger);
}

// ─── Tests ───────────────────────────────────────────────────────────────────

beforeEach(() => {
  mockLanguage = 'uk';
  mockSetLanguage.mockReset().mockResolvedValue(undefined);
});

describe('LanguageSwitcher', () => {
  it('renders without errors', () => {
    render(<LanguageSwitcher />);
    // The trigger row should be in the tree
    expect(screen.UNSAFE_getAllByType(require('react-native').Pressable).length).toBeGreaterThan(0);
  });

  it('renders the language list with testID "list-languages" after opening the modal', async () => {
    render(<LanguageSwitcher />);
    openModal();
    await waitFor(() => {
      expect(screen.getByTestId('list-languages')).toBeTruthy();
    });
  });

  it('renders all 6 supported languages after opening the modal', async () => {
    render(<LanguageSwitcher />);
    openModal();
    await waitFor(() => {
      for (const lang of SUPPORTED_LANGUAGES) {
        expect(screen.getByTestId(`item-language-${lang.code}`)).toBeTruthy();
      }
    });
  });

  it('shows the check icon only for the active language', async () => {
    mockLanguage = 'en';
    render(<LanguageSwitcher />);
    openModal();

    await waitFor(() => {
      expect(screen.getByTestId('icon-check-en')).toBeTruthy();
    });

    // No other language should have a check icon
    const otherLanguages = SUPPORTED_LANGUAGES.filter((l) => l.code !== 'en');
    for (const lang of otherLanguages) {
      expect(screen.queryByTestId(`icon-check-${lang.code}`)).toBeNull();
    }
  });

  it('calls setLanguage with the pressed language code', async () => {
    render(<LanguageSwitcher />);
    openModal();

    await waitFor(() => {
      expect(screen.getByTestId('item-language-it')).toBeTruthy();
    });

    fireEvent.press(screen.getByTestId('item-language-it'));

    await waitFor(() => {
      expect(mockSetLanguage).toHaveBeenCalledWith('it');
    });
  });

  it('calls setLanguage with each language code when each item is pressed', async () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      mockSetLanguage.mockReset().mockResolvedValue(undefined);
      mockLanguage = 'uk';

      const { unmount } = render(<LanguageSwitcher />);
      openModal();

      await waitFor(() => {
        expect(screen.getByTestId(`item-language-${lang.code}`)).toBeTruthy();
      });

      fireEvent.press(screen.getByTestId(`item-language-${lang.code}`));

      await waitFor(() => {
        expect(mockSetLanguage).toHaveBeenCalledWith(lang.code);
      });

      unmount();
    }
  });
});
