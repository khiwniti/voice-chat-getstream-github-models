// useTranslation hook for accessing translations in React components
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  getCurrentLanguage,
  getTranslations,
  storeLanguage,
  replacePlaceholders,
  getNestedValue,
  type Language,
  type Translations,
} from '@/i18n';

// Hook return type
interface UseTranslationReturn {
  t: (key: string, values?: Record<string, string | number>) => string;
  language: Language;
  setLanguage: (lang: Language) => void;
  translations: Translations;
  isRTL: boolean;
}

// RTL languages
const RTL_LANGUAGES: Language[] = ['ar'];

// Create a simple event system for language changes
type LanguageChangeListener = (language: Language) => void;
const languageChangeListeners = new Set<LanguageChangeListener>();

function notifyLanguageChange(language: Language) {
  languageChangeListeners.forEach((listener) => listener(language));
}

export function useTranslation(): UseTranslationReturn {
  const [language, setLanguageState] = useState<Language>(getCurrentLanguage);
  const [translations, setTranslations] = useState<Translations>(() =>
    getTranslations(getCurrentLanguage())
  );

  // Update translations when language changes
  useEffect(() => {
    const newTranslations = getTranslations(language);
    setTranslations(newTranslations);
  }, [language]);

  // Listen for language changes from other components
  useEffect(() => {
    const listener: LanguageChangeListener = (newLanguage) => {
      setLanguageState(newLanguage);
    };

    languageChangeListeners.add(listener);

    return () => {
      languageChangeListeners.delete(listener);
    };
  }, []);

  // Change language function
  const setLanguage = useCallback((newLanguage: Language) => {
    setLanguageState(newLanguage);
    storeLanguage(newLanguage);
    notifyLanguageChange(newLanguage);

    // Update document language attribute
    document.documentElement.lang = newLanguage;

    // Update document direction for RTL languages
    document.documentElement.dir = RTL_LANGUAGES.includes(newLanguage)
      ? 'rtl'
      : 'ltr';

    console.log(`🌍 Language changed to: ${newLanguage}`);
  }, []);

  // Translation function
  const t = useCallback(
    (key: string, values?: Record<string, string | number>): string => {
      // Get nested translation value
      const translation = getNestedValue(translations, key);

      if (!translation) {
        console.warn(`Translation missing for key: ${key}`);
        return key;
      }

      // Replace placeholders if values provided
      if (values) {
        return replacePlaceholders(translation, values);
      }

      return translation;
    },
    [translations]
  );

  // Check if current language is RTL
  const isRTL = useMemo(
    () => RTL_LANGUAGES.includes(language),
    [language]
  );

  return {
    t,
    language,
    setLanguage,
    translations,
    isRTL,
  };
}

// Export helper hooks
export function useLanguage(): [Language, (lang: Language) => void] {
  const { language, setLanguage } = useTranslation();
  return [language, setLanguage];
}

export function useT(): (
  key: string,
  values?: Record<string, string | number>
) => string {
  const { t } = useTranslation();
  return t;
}

export function useIsRTL(): boolean {
  const { isRTL } = useTranslation();
  return isRTL;
}
