import { act, renderHook } from '@testing-library/react-native';
import { useLanguageStore, SUPPORTED_LANGUAGES } from '../useLanguageStore';

const mockChangeLanguage = jest.fn().mockResolvedValue(undefined);

jest.mock('@/shared/i18n', () => ({
  __esModule: true,
  default: {
    language: 'uk',
    changeLanguage: (...args: unknown[]) => mockChangeLanguage(...args),
  },
}));

jest.mock('@/shared/lib/storage', () => ({
  mmkvStorage: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() },
}));

const INITIAL_STATE = { language: 'uk' as const };

describe('useLanguageStore', () => {
  beforeEach(() => {
    act(() => { useLanguageStore.setState(INITIAL_STATE); });
    jest.clearAllMocks();
    mockChangeLanguage.mockResolvedValue(undefined);
  });

  it('initialises with uk language', () => {
    const { result } = renderHook(() => useLanguageStore());
    expect(result.current.language).toBe('uk');
  });

  it('SUPPORTED_LANGUAGES contains 6 entries', () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(6);
  });

  it('SUPPORTED_LANGUAGES includes all required codes', () => {
    const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
    expect(codes).toContain('uk');
    expect(codes).toContain('en');
    expect(codes).toContain('it');
    expect(codes).toContain('es');
    expect(codes).toContain('fr');
    expect(codes).toContain('bg');
  });

  it('setLanguage calls i18n.changeLanguage with new code', async () => {
    const { result } = renderHook(() => useLanguageStore());
    await act(async () => { await result.current.setLanguage('en'); });
    expect(mockChangeLanguage).toHaveBeenCalledWith('en');
  });

  it('setLanguage updates store language after i18n resolves', async () => {
    const { result } = renderHook(() => useLanguageStore());
    await act(async () => { await result.current.setLanguage('fr'); });
    expect(result.current.language).toBe('fr');
  });

  it('can switch between all supported languages', async () => {
    const { result } = renderHook(() => useLanguageStore());
    for (const lang of SUPPORTED_LANGUAGES) {
      await act(async () => { await result.current.setLanguage(lang.code); });
      expect(result.current.language).toBe(lang.code);
    }
  });
});
