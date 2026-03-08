import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {currencyService, CurrencyCode, CurrencyConfig} from '../services/currencyService';
import {formatFromSar} from '../utils/formatCurrency';
import {useLanguage} from './LanguageContext';

type CurrencyContextValue = {
  currencyCode: CurrencyCode;
  currency: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => Promise<void>;
  formatFromSar: (amountSar: number) => string;
  convertFromSar: (amountSar: number) => number;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

const STORAGE_KEY = 'currency_code';

export const CurrencyProvider: React.FC<React.PropsWithChildren> = ({children}) => {
  const {language} = useLanguage();
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>('USD');
  const [isReady, setIsReady] = useState(false);

  // Load saved currency on mount
  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored === 'USD' || stored === 'JOD' || stored === 'SAR') {
          setCurrencyCode(stored);
        } else {
          setCurrencyCode('SAR');
        }
      } catch (error) {
        console.warn('[Currency] Failed to load saved currency, falling back to SAR:', error);
        setCurrencyCode('SAR');
      } finally {
        setIsReady(true);
      }
    };
    load();
  }, []);

  const setCurrency = useCallback(async (code: CurrencyCode) => {
    try {
      setCurrencyCode(code);
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch (error) {
      console.error('[Currency] Failed to persist currency code:', error);
    }
  }, []);

  const currency = useMemo(
    () => currencyService.getCurrencyConfig(currencyCode),
    [currencyCode],
  );

  const convertFromSar = useCallback(
    (amountSar: number) => currencyService.convertFromSar(amountSar, currencyCode),
    [currencyCode],
  );

  const format = useCallback(
    (amountSar: number) =>
      formatFromSar(amountSar, currencyCode, {
        language,
        currencyConfig: currency,
      }),
    [currencyCode, language, currency],
  );

  const value: CurrencyContextValue = useMemo(
    () => ({
      currencyCode,
      currency,
      setCurrency,
      formatFromSar: format,
      convertFromSar,
    }),
    [currencyCode, currency, setCurrency, format, convertFromSar],
  );

  // While currency is initializing, we can still render children with default SAR
  if (!isReady) {
    return (
      <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
    );
  }

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrencyContext = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrencyContext must be used within a CurrencyProvider');
  }
  return ctx;
};


