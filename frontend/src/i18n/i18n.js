import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { APP_CONFIG } from '../constants/appConfig';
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
      defaultVariables: {
        siteName: APP_CONFIG.appName,
        appName: APP_CONFIG.appName,
        brand: APP_CONFIG.appName,
      },
    },
  });

export function syncI18nSiteName(siteName) {
  const resolved = String(siteName || '').trim() || APP_CONFIG.appName;
  if (i18n.options?.interpolation) {
    i18n.options.interpolation.defaultVariables = {
      ...(i18n.options.interpolation.defaultVariables || {}),
      siteName: resolved,
      appName: resolved,
      brand: resolved,
    };
  }
  i18n.emit('languageChanged', i18n.language);
}

if (!localStorage.getItem(LANGUAGE_STORAGE_KEY)) {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
  i18n.changeLanguage('en');
}

import { localizeDynamicText, translateReviewComment } from './transliterate';

export function translateVehicleType(t, name) {
  if (!name) return '';
  const key = String(name).trim().toLowerCase();
  const mapped = t(`vehicleTypes.${key}`, { defaultValue: '' });
  if (mapped) return mapped;
  return localizeDynamicText(name, i18n.language);
}

export function translateVehicleDesc(t, name, fallbackDesc = '') {
  if (!name) return fallbackDesc;
  const key = String(name).trim().toLowerCase();
  return t(`vehicleTypeDescs.${key}`, { defaultValue: fallbackDesc });
}

export { localizeDynamicText, translateReviewComment };

export default i18n;
