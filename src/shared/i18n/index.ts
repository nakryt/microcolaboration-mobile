import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import uk from './locales/uk.json';
import it from './locales/it.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import bg from './locales/bg.json';

const deviceLocale = Localization.getLocales()[0]?.languageCode ?? 'en';
const supportedLocales = ['en', 'uk', 'it', 'es', 'fr', 'bg'];
const lng = supportedLocales.includes(deviceLocale) ? deviceLocale : 'en';

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    uk: { translation: uk },
    it: { translation: it },
    es: { translation: es },
    fr: { translation: fr },
    bg: { translation: bg },
  },
  lng,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  compatibilityJSON: 'v4',
});

export default i18n;
