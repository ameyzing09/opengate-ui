import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@src/i18n/locales/en.json'
import hi from '@src/i18n/locales/hi.json'
import mr from '@src/i18n/locales/mr.json'

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    mr: { translation: mr },
    hi: { translation: hi },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
