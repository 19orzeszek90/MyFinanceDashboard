'use client';

import { useStats } from '@/hooks/useStats';
import { useTranslations } from 'next-intl';
import { DonutChart } from '@/components/charts/DonutChart';

const COLORS = ['hsl(221, 83%, 53%)', 'hsl(142, 71%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(0, 84%, 60%)', 'hsl(280, 60%, 55%)'];

export function LoanDistribution() {
  const { stats, loading } = useStats();
  const t = useTranslations('dashboard');

  if (loading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <div className="h-48 w-48 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  if (!stats) return null;

  const data = (stats.byBank || []).map((item, i) => ({
    name: item.name,
    value: item.value,
    color: COLORS[i % COLORS.length],
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
        {t('noData')}
      </div>
    );
  }

  return (
    <div>
      <DonutChart
        data={data}
        height={300}
        innerRadius={55}
        outerRadius={90}
      />
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            {item.name}
          </div>
        ))}
      </div>
    </div>
  );
}