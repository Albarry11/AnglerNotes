export type CurrencyRates = {
  IDR: number;
  JPY: number;
  AUD: number;
  USD: number;
};

export const fetchExchangeRates = async (): Promise<CurrencyRates> => {
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rate');
    }
    const data = await response.json();
    return {
      IDR: data.rates.IDR ?? 16200,
      JPY: data.rates.JPY ?? 150,
      AUD: data.rates.AUD ?? 1.55,
      USD: 1,
    };
  } catch (error) {
    console.error('Currency API Error:', error);
    // Fallback rates
    return {
      IDR: 16200,
      JPY: 150,
      AUD: 1.55,
      USD: 1,
    };
  }
};
