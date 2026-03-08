export type CurrencyCode = 'SAR' | 'USD' | 'JOD';

export type CurrencyConfig = {
  code: CurrencyCode;
  label: string;
  symbol: string;
  decimals: number;
};

const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  SAR: {
    code: 'SAR',
    label: 'Saudi Riyal',
    symbol: 'SAR',
    decimals: 2,
  },
  USD: {
    code: 'USD',
    label: 'US Dollar',
    symbol: '$',
    decimals: 2,
  },
  JOD: {
    code: 'JOD',
    label: 'Jordanian Dinar',
    symbol: 'JD',
    decimals: 2,
  },
};

// Exchange rates relative to SAR as base.
// NOTE: These are placeholder values and should be replaced with backend-driven rates.
const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  SAR: 1,
  USD: 0.27,
  JOD: 0.19,
};

export const currencyService = {
  getSupportedCurrencies(): CurrencyConfig[] {
    return Object.values(CURRENCIES);
  },

  getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
    return CURRENCIES[code] ?? CURRENCIES.SAR;
  },

  /**
   * Convert amount from SAR (base) to target currency.
   */
  convertFromSar(amountSar: number, target: CurrencyCode): number {
    const rate = EXCHANGE_RATES[target] ?? 1;
    return amountSar * rate;
  },

  /**
   * Placeholder for future backend-driven rate updates.
   */
  getExchangeRates(): Record<CurrencyCode, number> {
    return {...EXCHANGE_RATES};
  },
};

export default currencyService;


