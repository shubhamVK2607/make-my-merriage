// Text setup (react-i18next). Every word on screen comes from locales/<language>/translation.json,
// so Hindi can be added later as locales/hi without rewriting screens (PRD GEN-1).
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../locales/en/translation.json';

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
