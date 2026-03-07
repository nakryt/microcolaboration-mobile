// Prevent expo's winter runtime from crashing in jest (Expo SDK 54)
global.__ExpoImportMetaRegistry = { registry: new Map(), get: () => undefined, set: () => {} };
// structuredClone polyfill needed by expo winter runtime
if (!global.structuredClone) {
  global.structuredClone = (obj) => JSON.parse(JSON.stringify(obj));
}
// Suppress FormData patch attempt
global.FormData = global.FormData || class FormData {};

// ─── i18n mock ───────────────────────────────────────────────────────────────
// jest.mock() factories are hoisted and cannot reference out-of-scope variables.
// We inline the translation logic using a factory function prefixed with "mock"
// so jest's babel plugin allows it.

jest.mock('react-i18next', () => {
  const mockUk = require('../shared/i18n/locales/uk.json');
  function mockGetNested(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }
  function mockT(key, params) {
    let value = mockGetNested(mockUk, key);
    if (value === undefined) return key;
    if (params && typeof value === 'string') {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
      });
    }
    return value;
  }
  return {
    useTranslation: () => ({ t: mockT, i18n: { language: 'uk', changeLanguage: jest.fn() } }),
    Trans: ({ children }) => children,
    initReactI18next: { type: '3rdParty', init: jest.fn() },
  };
});

jest.mock('i18next', () => {
  const mockUk = require('../shared/i18n/locales/uk.json');
  function mockGetNested(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }
  function mockT(key, params) {
    let value = mockGetNested(mockUk, key);
    if (value === undefined) return key;
    if (params && typeof value === 'string') {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
      });
    }
    return value;
  }
  return {
    use: () => ({ init: jest.fn() }),
    t: mockT,
    language: 'uk',
  };
});

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'uk' }],
}));
