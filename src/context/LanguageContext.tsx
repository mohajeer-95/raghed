import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {useTranslation} from 'react-i18next';
import i18n from '../i18n';
import {changeLanguage, getCurrentLanguage, getI18nInitPromise, isI18nInitialized, isRTL as checkIsRTL} from '../i18n';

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
  const [language, setLanguage] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(true);
  const [isI18nReady, setIsI18nReady] = useState(false);
  const {t} = useTranslation();

  // Initialize language on mount
  useEffect(() => {
    const init = async () => {
      try {
        await getI18nInitPromise();
        const currentLang = getCurrentLanguage();
        setLanguage(currentLang);
        setIsI18nReady(true);
      } catch (error) {
        console.error('[Language] Failed to initialize', error);
        setIsI18nReady(true); // Set to true even on error to prevent blocking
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

  const rtl = useMemo(() => checkIsRTL(), [language]);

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
