import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import {I18nManager} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const en = require('./locales/en.json') as Record<string, any>;
const ar = require('./locales/ar.json') as Record<string, any>;

const LANGUAGE_STORAGE_KEY = 'rageed.language.preference';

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
  const language = getDeviceLanguage();

  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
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

export const changeLanguage = async (language: 'en' | 'ar') => {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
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
