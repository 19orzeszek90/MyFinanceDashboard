'use client';

import { useFormatter } from 'next-intl';

export function useCurrency(locale: string = 'pl') {
  const format = useFormatter();

  const formatCurrency = (amount: number | string, currency: string = 'PLN') => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return format.number(num, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return { formatCurrency };
}