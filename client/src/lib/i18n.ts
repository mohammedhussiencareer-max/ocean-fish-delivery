import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import arTranslations from '../locales/ar.json';
import enTranslations from '../locales/en.json';

// i18n configuration
i18n
    .use(LanguageDetector) // Detect user language
    .use(initReactI18next) // Pass i18n to react-i18next
    .init({
        resources: {
            ar: { translation: arTranslations },
            en: { translation: enTranslations },
        },
        lng: 'ar', // Force Arabic as default
        fallbackLng: 'ar', // Default to Arabic
        interpolation: {
            escapeValue: false, // React already escapes values
        },
        detection: {
            // Only check localStorage for saved preference, not browser language
            order: ['localStorage'],
            // Cache language in localStorage
            caches: ['localStorage'],
            // Key to store language preference
            lookupLocalStorage: 'ocean-lang',
        },
    });

// Update document direction and lang attribute
export const updateDocumentDirection = (lang: string) => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
};

// Listen for language changes
i18n.on('languageChanged', (lang) => {
    updateDocumentDirection(lang);
});

// Set initial direction
updateDocumentDirection(i18n.language || 'ar');

export default i18n;
