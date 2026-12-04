import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import gu from './locales/gu.json';
import hi from './locales/hi.json';

export const LANGUAGE_STORAGE_KEY = 'happy_traveller_language';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      gu: { translation: gu },
      hi: { translation: hi },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'gu', 'hi'],
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

if (!localStorage.getItem(LANGUAGE_STORAGE_KEY)) {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
  i18n.changeLanguage('en');
}

export function translateVehicleType(t, name) {
  if (!name) return '';
  const key = String(name).trim().toLowerCase();
  return t(`vehicleTypes.${key}`, { defaultValue: name });
}

export default i18n;
