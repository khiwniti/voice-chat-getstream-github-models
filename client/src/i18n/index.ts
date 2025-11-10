// i18n configuration and utilities for Vox Chat Assistant
import en from './en';
import es from './es';
import th from './th';

// Supported languages
export const SUPPORTED_LANGUAGES = {
  en: { name: 'English', nativeName: 'English', flag: '🇺🇸' },
  es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  th: { name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  ru: { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  ar: { name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
} as const;

export type Language = keyof typeof SUPPORTED_LANGUAGES;

// Translation type
export type Translations = typeof en;

// Available translations
const translations: Record<string, Translations> = {
  en,
  es: es as unknown as Translations,
  th: th as unknown as Translations,
  // Other languages will default to English until translated
  fr: en,
  de: en,
  zh: en,
  ja: en,
  ko: en,
  pt: en,
  ru: en,
  ar: en,
  hi: en,
  it: en,
};

// Get translation by language code
export function getTranslations(language: Language): Translations {
  return translations[language] || en;
}

// Get browser language
export function getBrowserLanguage(): Language {
  const browserLang = navigator.language.split('-')[0].toLowerCase();
  return (browserLang in SUPPORTED_LANGUAGES ? browserLang : 'en') as Language;
}

// Storage key for language preference
const LANGUAGE_STORAGE_KEY = 'vox_chat_language';

// Get stored language preference
export function getStoredLanguage(): Language | null {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && stored in SUPPORTED_LANGUAGES) {
      return stored as Language;
    }
  } catch (error) {
    console.warn('Failed to get stored language:', error);
  }
  return null;
}

// Store language preference
export function storeLanguage(language: Language): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    console.warn('Failed to store language:', error);
  }
}

// Get current language (stored > browser > default)
export function getCurrentLanguage(): Language {
  return getStoredLanguage() || getBrowserLanguage() || 'en';
}

// Helper function to replace placeholders in translations
export function replacePlaceholders(
  text: string,
  values: Record<string, string | number>
): string {
  let result = text;
  Object.entries(values).forEach(([key, value]) => {
    result = result.replace(new RegExp(`{${key}}`, 'g'), String(value));
  });
  return result;
}

// Helper to get nested translation value
export function getNestedValue(
  obj: any,
  path: string
): string | undefined {
  const keys = path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      return undefined;
    }
  }

  return typeof current === 'string' ? current : undefined;
}

// Export default English translations
export { en as defaultTranslations };
export default translations;
