'use client';

import { useStats } from '@/hooks/useStats';
import { useTranslations } from 'next-intl';
import { DonutChart } from '@/components/charts/DonutChart';

const STATUS_COLORS: Record<string, string> = {
  active: 'hsl(221, 83%, 53%)',
  paid: 'hsl(142, 71%, 45%)',
  archived: 'hsl(215, 20%, 65%)',
  defaulted: 'hsl(0, 84%, 60%)',
};

export function LoanStatusChart() {
  const { stats, loading } = useStats();
  const t = useTranslations('loans');

  if (loading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <div className="h-48 w-48 animate-pulse rounded-full bg-muted" />
      </div>
    );
  }

  if (!stats) return null;

  const statusLabels: Record<string, string> = {
    active: t('status.active'),
    paid: t('status.paid'),
    archived: t('status.archived'),
    defaulted: t('status.defaulted'),
  };

  const data = Object.entries(stats.loansByStatus)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
    name: statusLabels[status] || status,
    value: count,
    color: STATUS_COLORS[status],
  }));

  return (
    <DonutChart
      data={data}
      innerRadius={50}
      outerRadius={85}
      height={300}
      showLabel
    />
  );
}
