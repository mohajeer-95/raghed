import {CurrencyCode, CurrencyConfig, currencyService} from '../services/currencyService';

export type FormatCurrencyOptions = {
  language?: 'en' | 'ar';
};

/**
 * Format a numeric amount (already in the target currency)
 * according to currency and language rules.
 */
export const formatCurrencyValue = (
  amount: number,
  currency: CurrencyConfig,
  options: FormatCurrencyOptions = {},
): string => {
  const {language = 'en'} = options;
  const fixed = amount.toFixed(currency.decimals);

  switch (currency.code) {
    case 'SAR':
      if (language === 'ar') {
        // Example: 25.00 ر.س
        return `${fixed} ر.س`;
      }
      // Example: SAR 25.00
      return `SAR ${fixed}`;
    case 'USD':
      // Example: $25.00
      return `$${fixed}`;
    case 'JOD':
      // Example: 25.00 JD
      return `${fixed} JD`;
    default:
      return `${currency.symbol} ${fixed}`;
  }
};

/**
 * Convenience helper for formatting an amount in SAR into the selected currency.
 */
export const formatFromSar = (
  amountSar: number,
  targetCode: CurrencyCode,
  options: FormatCurrencyOptions & {currencyConfig?: CurrencyConfig} = {},
): string => {
  const code = targetCode || 'SAR';
  const config = options.currencyConfig ?? currencyService.getCurrencyConfig(code);
  const converted = currencyService.convertFromSar(amountSar, code);
  return formatCurrencyValue(converted, config, options);
};


