import { useState, useEffect, useCallback } from 'react';
import { getCurrentLanguage, storeLanguage, type Language } from '@/i18n';

// Language to speech recognition locale mapping
const SPEECH_RECOGNITION_LOCALES: Record<Language, string> = {
  en: 'en-US',
  es: 'es-ES',
  th: 'th-TH',
  fr: 'fr-FR',
  de: 'de-DE',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  pt: 'pt-BR',
  ru: 'ru-RU',
  ar: 'ar-SA',
  hi: 'hi-IN',
  it: 'it-IT',
};

// Language to speech synthesis voice name patterns
const SPEECH_SYNTHESIS_PATTERNS: Record<Language, string[]> = {
  en: ['en-US', 'en-GB', 'English'],
  es: ['es-ES', 'es-MX', 'Spanish', 'Español'],
  th: ['th-TH', 'Thai', 'ไทย'],
  fr: ['fr-FR', 'French', 'Français'],
  de: ['de-DE', 'German', 'Deutsch'],
  zh: ['zh-CN', 'zh-TW', 'Chinese', '中文'],
  ja: ['ja-JP', 'Japanese', '日本語'],
  ko: ['ko-KR', 'Korean', '한국어'],
  pt: ['pt-BR', 'pt-PT', 'Portuguese', 'Português'],
  ru: ['ru-RU', 'Russian', 'Русский'],
  ar: ['ar-SA', 'Arabic', 'العربية'],
  hi: ['hi-IN', 'Hindi', 'हिन्दी'],
  it: ['it-IT', 'Italian', 'Italiano'],
};

export function useLanguage() {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(getCurrentLanguage());

  // Update language and persist to localStorage
  const changeLanguage = useCallback((language: Language) => {
    setCurrentLanguage(language);
    storeLanguage(language);
    console.log(`🌐 Language changed to: ${language}`);
  }, []);

  // Get speech recognition locale for current language
  const getSpeechRecognitionLocale = useCallback((language?: Language): string => {
    const lang = language || currentLanguage;
    return SPEECH_RECOGNITION_LOCALES[lang] || 'en-US';
  }, [currentLanguage]);

  // Find best matching voice for current language
  const findVoiceForLanguage = useCallback((
    voices: SpeechSynthesisVoice[],
    language?: Language
  ): SpeechSynthesisVoice | null => {
    const lang = language || currentLanguage;
    const patterns = SPEECH_SYNTHESIS_PATTERNS[lang] || [];

    // Try to find voice matching language patterns
    for (const pattern of patterns) {
      const voice = voices.find(v =>
        v.lang.startsWith(pattern) ||
        v.name.includes(pattern)
      );
      if (voice) {
        console.log(`🎤 Found voice for ${lang}: ${voice.name} (${voice.lang})`);
        return voice;
      }
    }

    // Fallback to first voice matching language code
    const fallbackVoice = voices.find(v => v.lang.startsWith(lang));
    if (fallbackVoice) {
      console.log(`🎤 Using fallback voice for ${lang}: ${fallbackVoice.name}`);
      return fallbackVoice;
    }

    console.warn(`⚠️ No voice found for language ${lang}, using default`);
    return voices[0] || null;
  }, [currentLanguage]);

  // Check if language is supported for speech recognition
  const isSpeechRecognitionSupported = useCallback((language?: Language): boolean => {
    const lang = language || currentLanguage;
    return lang in SPEECH_RECOGNITION_LOCALES;
  }, [currentLanguage]);

  // Check if language is supported for speech synthesis
  const isSpeechSynthesisSupported = useCallback((
    voices: SpeechSynthesisVoice[],
    language?: Language
  ): boolean => {
    const lang = language || currentLanguage;
    const patterns = SPEECH_SYNTHESIS_PATTERNS[lang] || [];
    return patterns.some(pattern =>
      voices.some(v => v.lang.startsWith(pattern) || v.name.includes(pattern))
    );
  }, [currentLanguage]);

  // Get language display name
  const getLanguageDisplayName = useCallback((language?: Language): string => {
    const lang = language || currentLanguage;
    const langMap: Record<Language, string> = {
      en: 'English',
      es: 'Español',
      th: 'ไทย',
      fr: 'Français',
      de: 'Deutsch',
      zh: '中文',
      ja: '日本語',
      ko: '한국어',
      pt: 'Português',
      ru: 'Русский',
      ar: 'العربية',
      hi: 'हिन्दी',
      it: 'Italiano',
    };
    return langMap[lang] || 'English';
  }, [currentLanguage]);

  // Get language flag emoji
  const getLanguageFlag = useCallback((language?: Language): string => {
    const lang = language || currentLanguage;
    const flagMap: Record<Language, string> = {
      en: '🇺🇸',
      es: '🇪🇸',
      th: '🇹🇭',
      fr: '🇫🇷',
      de: '🇩🇪',
      zh: '🇨🇳',
      ja: '🇯🇵',
      ko: '🇰🇷',
      pt: '🇵🇹',
      ru: '🇷🇺',
      ar: '🇸🇦',
      hi: '🇮🇳',
      it: '🇮🇹',
    };
    return flagMap[lang] || '🌐';
  }, [currentLanguage]);

  // Detect browser language and suggest if different
  useEffect(() => {
    const browserLang = navigator.language.split('-')[0].toLowerCase() as Language;
    if (browserLang in SPEECH_RECOGNITION_LOCALES && browserLang !== currentLanguage) {
      console.log(`💡 Browser language detected: ${browserLang} (current: ${currentLanguage})`);
    }
  }, [currentLanguage]);

  return {
    currentLanguage,
    changeLanguage,
    getSpeechRecognitionLocale,
    findVoiceForLanguage,
    isSpeechRecognitionSupported,
    isSpeechSynthesisSupported,
    getLanguageDisplayName,
    getLanguageFlag,
  };
}
