import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from '@/shared/lib/storage';
import i18n from '@/shared/i18n';

export const SUPPORTED_LANGUAGES = [
  { code: 'uk', label: 'Українська', flag: '🇺🇦' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'bg', label: 'Български', flag: '🇧🇬' },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

interface LanguageState {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => Promise<void>;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: (SUPPORTED_LANGUAGES.map((l) => l.code) as string[]).includes(i18n.language)
        ? (i18n.language as LanguageCode)
        : 'en',
      setLanguage: async (code) => {
        await i18n.changeLanguage(code);
        set({ language: code });
      },
    }),
    {
      name: 'language-store',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
