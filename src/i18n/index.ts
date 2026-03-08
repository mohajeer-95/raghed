import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import {I18nManager} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import translations using require for React Native compatibility
// eslint-disable-next-line @typescript-eslint/no-var-requires
const en = require('./locales/en.json') as Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const ar = require('./locales/ar.json') as Record<string, any>;

const LANGUAGE_STORAGE_KEY = 'rageed.language.preference';

// Get device language
const getDeviceLanguage = (): string => {
  const locales = RNLocalize.getLocales();
  const deviceLanguage = locales[0]?.languageCode || 'en';
  
  // Check if device language is Arabic
  if (deviceLanguage === 'ar' || deviceLanguage.startsWith('ar')) {
    return 'ar';
  }
  
  // Default to English
  return 'en';
};

// Initialize language from storage or device
export const initializeLanguage = async (): Promise<string> => {
  try {
    const storedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === 'ar' || storedLanguage === 'en') {
      return storedLanguage;
    }
  } catch (error) {
    console.warn('[i18n] Failed to load language preference', error);
  }
  
  // Use device language as default
  return getDeviceLanguage();
};

// Set RTL/LTR direction
const setRTL = (isRTL: boolean) => {
  // Allow RTL layout
  I18nManager.allowRTL(true);
  
  // Swap left and right in RTL mode for proper layout flipping
  I18nManager.swapLeftAndRightInRTL(true);
  
  // Force RTL direction
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.forceRTL(isRTL);
    
    // On Android, we need to restart the app for RTL to take full effect
    // On iOS, it should work immediately
    if (require('react-native').Platform.OS === 'android') {
      // Note: On Android, RTL changes require app restart
      // The layout will update, but some native components might need a restart
      // We'll handle this gracefully by allowing the app to continue
    }
  }
};

// Initialize i18n
const initI18n = async () => {
  const language = await initializeLanguage();
  const isRTL = language === 'ar';
  
  // Set RTL direction
  setRTL(isRTL);
  
  await i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    resources: {
      en: {translation: en},
      ar: {translation: ar},
    },
    lng: language,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    react: {
      useSuspense: false, // Disable suspense for React Native
    },
  });
  
  return language;
};

// Change language
export const changeLanguage = async (language: 'en' | 'ar') => {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    const isRTL = language === 'ar';
    setRTL(isRTL);
    await i18n.changeLanguage(language);
    return true;
  } catch (error) {
    console.error('[i18n] Failed to change language', error);
    return false;
  }
};

// Get current language
export const getCurrentLanguage = (): 'en' | 'ar' => {
  return (i18n.language || 'en') as 'en' | 'ar';
};

// Check if current language is RTL
export const isRTL = (): boolean => {
  return getCurrentLanguage() === 'ar';
};

// Initialize on import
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

// Check if i18n is initialized
export const isI18nInitialized = (): boolean => {
  return isInitialized && i18n.isInitialized;
};

export default i18n;
