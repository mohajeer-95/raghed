import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {AppState, AppStateStatus, I18nManager} from 'react-native';
import {useTranslation} from 'react-i18next';
import i18n from '../i18n';
import {changeLanguage, getCurrentLanguage, getDeviceLanguage, getI18nInitPromise, isI18nInitialized} from '../i18n';

type Language = 'en' | 'ar';

interface LanguageContextValue {
  language: Language;
  isRTL: boolean;
  changeLanguage: (lang: Language) => Promise<void>;
  t: (key: string, options?: any) => string;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<React.PropsWithChildren> = ({children}) => {
  const [language, setLanguage] = useState<Language>(getDeviceLanguage());
  const [isLoading, setIsLoading] = useState(true);
  const [isI18nReady, setIsI18nReady] = useState(false);
  const {t} = useTranslation();

  useEffect(() => {
    const init = async () => {
      try {
        await getI18nInitPromise();
        const currentLang = getCurrentLanguage();
        setLanguage(currentLang);
        setIsI18nReady(true);
      } catch (error) {
        console.error('[Language] Failed to initialize', error);
        setLanguage(getDeviceLanguage());
        setIsI18nReady(true);
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  // Listen for language changes from i18n (only after initialization)
  useEffect(() => {
    if (!isI18nReady || !isI18nInitialized()) {
      return;
    }

    // Double-check that i18n has event emitter methods
    if (typeof i18n.on !== 'function' || typeof i18n.off !== 'function') {
      console.warn('[Language] i18n event emitter methods not available');
      return;
    }

    const handleLanguageChange = (lng: string) => {
      const lang = (lng === 'ar' ? 'ar' : 'en') as Language;
      setLanguage(lang);
    };

    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      if (typeof i18n.off === 'function') {
        i18n.off('languageChanged', handleLanguageChange);
      }
    };
  }, [isI18nReady]);

  // When app comes to foreground, sync with device/app language (e.g. user changed it in Settings)
  useEffect(() => {
    if (!isI18nReady || !isI18nInitialized()) {
      return;
    }

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState !== 'active') {
        return;
      }
      const deviceLang = getDeviceLanguage();
      const current = getCurrentLanguage();
      if (deviceLang !== current) {
        changeLanguage(deviceLang).then(() => setLanguage(deviceLang));
      }
    };

    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [isI18nReady]);

  const handleChangeLanguage = useCallback(async (lang: Language) => {
    try {
      const success = await changeLanguage(lang);
      if (success) {
        setLanguage(lang);
      }
    } catch (error) {
      console.error('[Language] Failed to change language', error);
      throw error;
    }
  }, []);

  const rtl = language === 'ar';

  const value = useMemo(
    () => ({
      language,
      isRTL: rtl,
      changeLanguage: handleChangeLanguage,
      t,
      isLoading,
    }),
    [language, rtl, handleChangeLanguage, t, isLoading],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
