'use client';

import { useStats } from '@/hooks/useStats';
import { useTranslations, useLocale } from 'next-intl';
import { BarChart } from '@/components/charts/BarChart';
import { DEFAULT_CURRENCY } from '@/lib/constants';

export function MonthlyPaymentChart() {
  const { stats, loading } = useStats();
  const locale = useLocale();

  if (loading) {
    return (
      <div className="h-[300px] animate-pulse rounded-lg bg-muted" />
    );
  }

  if (!stats) return null;

  const data = stats.monthlyProjection.map((item) => {
    // Format month label: "2025-03" -> "Mar"
    const parts = item.month.split('-');
    const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
    return {
      month: new Intl.DateTimeFormat(locale, {
        month: 'short',
      }).format(date),
      amount: item.amount,
      loanAmount: item.loanAmount,
      recurringAmount: item.recurringAmount,
    };
  });

  return (
    <BarChart
      data={data}
      dataKey="amount"
      xAxisKey="month"
      color="var(--color-primary)"
      currency={DEFAULT_CURRENCY}
      locale={locale}
      height={300}
      tooltipItemsBuilder={(datum) => [
        { name: 'Loans', value: Number(datum.loanAmount ?? 0), color: 'var(--color-primary)' },
        { name: 'Recurring', value: Number(datum.recurringAmount ?? 0), color: 'var(--color-accent)' },
        { name: 'Total', value: Number(datum.amount ?? 0), color: 'var(--color-warning)' },
      ]}
    />
  );
}
