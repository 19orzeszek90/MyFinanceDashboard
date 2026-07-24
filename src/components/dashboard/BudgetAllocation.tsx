'use client';

import { useLocale, useTranslations } from 'next-intl';
import { DonutChart } from '@/components/charts/DonutChart';
import { useStats } from '@/hooks/useStats';
import { DEFAULT_CURRENCY } from '@/lib/constants';

const COLORS = {
  needs: 'hsl(221, 83%, 53%)',
  wants: 'hsl(38, 92%, 50%)',
  savings: 'hsl(142, 71%, 45%)',
} as const;

export function BudgetAllocation() {
  const { stats, loading } = useStats();
  const t = useTranslations('dashboard');
  const locale = useLocale();

  if (loading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <div className="h-48 w-48 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  if (!stats) return null;

  const data = stats.budgetBuckets.map((item) => ({
    name: t(`budgetBucketLabels.${item.name}`),
    value: item.amount,
    color: COLORS[item.name],
    percentage: item.percentage,
  }));

  return (
    <div>
      <DonutChart
        data={data}
        currency={DEFAULT_CURRENCY}
        locale={locale}
        height={300}
        innerRadius={55}
        outerRadius={90}
      />
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            {item.name} {item.percentage}%
          </div>
        ))}
      </div>
    </div>
  );
}