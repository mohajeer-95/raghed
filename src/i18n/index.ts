import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import {I18nManager} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const en = require('./locales/en.json') as Record<string, any>;
const ar = require('./locales/ar.json') as Record<string, any>;

export const LANGUAGE_STORAGE_KEY = 'rageed.language.preference';
/** @deprecated Legacy key — kept in sync for older API client reads */
const LEGACY_API_LANGUAGE_KEY = 'language';

export type AppLanguage = 'en' | 'ar';

const normalizeLanguage = (value?: string | null): AppLanguage | null => {
  if (!value) return null;
  if (value === 'ar' || value.startsWith('ar')) return 'ar';
  if (value === 'en' || value.startsWith('en')) return 'en';
  return null;
};

export const persistLanguagePreference = async (language: AppLanguage): Promise<void> => {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await AsyncStorage.setItem(LEGACY_API_LANGUAGE_KEY, language);
};

/** Language sent as API `Accept-Language` header — synced with app i18n */
export const getApiLanguage = async (): Promise<AppLanguage> => {
  if (isI18nInitialized()) {
    const fromI18n = normalizeLanguage(i18n.language);
    if (fromI18n) return fromI18n;
  }

  try {
    const stored = normalizeLanguage(await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY));
    if (stored) return stored;

    const legacy = normalizeLanguage(await AsyncStorage.getItem(LEGACY_API_LANGUAGE_KEY));
    if (legacy) return legacy;
  } catch (error) {
    console.warn('[i18n] Failed to read language for API header', error);
  }

  return getDeviceLanguage();
};

export const getDeviceLanguage = (): 'en' | 'ar' => {
  const locales = RNLocalize.getLocales();
  const deviceLanguage = locales[0]?.languageCode || 'en';
  if (deviceLanguage === 'ar' || deviceLanguage.startsWith('ar')) {
    return 'ar';
  }
  return 'en';
};

// Disable native RTL flipping — the app handles RTL manually via context isRTL
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);

const initI18n = async () => {
  let language: AppLanguage = getDeviceLanguage();

  try {
    const stored =
      normalizeLanguage(await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)) ??
      normalizeLanguage(await AsyncStorage.getItem(LEGACY_API_LANGUAGE_KEY));
    if (stored) {
      language = stored;
    }
    await persistLanguagePreference(language);
  } catch (_) {}

  await i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    resources: {
      en: {translation: en},
      ar: {translation: ar},
    },
    lng: language,
    fallbackLng: 'en',
    interpolation: {escapeValue: false},
    react: {useSuspense: false},
  });

  return language;
};

export const changeLanguage = async (language: AppLanguage) => {
  try {
    await persistLanguagePreference(language);
    await i18n.changeLanguage(language);
    return true;
  } catch (error) {
    console.error('[i18n] Failed to change language', error);
    return false;
  }
};

export const getCurrentLanguage = (): 'en' | 'ar' => {
  return (i18n.language || 'en') as 'en' | 'ar';
};

export const isRTL = (): boolean => {
  return getCurrentLanguage() === 'ar';
};

let initPromise: Promise<string> | null = null;
let isInitialized = false;

export const getI18nInitPromise = (): Promise<string> => {
  if (!initPromise) {
    initPromise = initI18n().then(lang => {
      isInitialized = true;
      return lang;
    });
  }
  return initPromise;
};

export const isI18nInitialized = (): boolean => {
  return isInitialized && i18n.isInitialized;
};

export default i18n;
