'use client';

import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';
import { DEFAULT_CURRENCY } from '@/lib/constants';

interface CurrencyDisplayProps {
  amount: number | string;
  currency?: string;
  locale?: string;
  className?: string;
  showSymbol?: boolean;
  fractionDigits?: number;
}

export function CurrencyDisplay({
  amount,
  currency = DEFAULT_CURRENCY,
  locale: localeProp,
  className,
  showSymbol = true,
  fractionDigits = 2,
}: CurrencyDisplayProps) {
  const intlLocale = useLocale();
  const activeLocale = localeProp || intlLocale;

  const num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(num)) {
    return <span className={cn('text-muted-foreground', className)}>—</span>;
  }

  const formatted = new Intl.NumberFormat(activeLocale, {
    style: showSymbol ? 'currency' : 'decimal',
    currency: showSymbol ? currency : undefined,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(num);

  return (
    <span className={cn('tabular-nums', className)}>
      {formatted}
    </span>
  );
}