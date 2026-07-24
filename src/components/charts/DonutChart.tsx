'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { cn } from '@/lib/utils';

interface DonutChartData {
  name: string;
  value: number;
  color?: string;
}

interface DonutChartProps {
  data: DonutChartData[];
  currency?: string;
  locale?: string;
  innerRadius?: number;
  outerRadius?: number;
  className?: string;
  height?: number;
  showLabel?: boolean;
  emptyText?: string;
}

const DEFAULT_COLORS = [
  'hsl(221, 83%, 53%)',
  'hsl(142, 71%, 45%)',
  'hsl(38, 92%, 50%)',
  'hsl(0, 84%, 60%)',
  'hsl(271, 81%, 56%)',
  'hsl(190, 90%, 50%)',
];

export function DonutChart({
  data,
  currency = 'PLN',
  locale = 'pl',
  innerRadius = 60,
  outerRadius = 100,
  className,
  height = 300,
  showLabel = false,
  emptyText,
}: DonutChartProps) {
  const hasData = data.length > 0 && data.some((d) => d.value > 0);

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className={cn('relative', className)}>
      {!hasData ? (
        <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
          {emptyText || 'Brak danych'}
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                animationBegin={0}
                animationDuration={800}
                animationEasing="ease-out"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                content={
                  <ChartTooltip currency={currency} locale={locale} />
                }
              />
            </PieChart>
          </ResponsiveContainer>
          {showLabel && total > 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <span className="block text-2xl font-bold text-foreground">
                  {total}
                </span>
                <span className="text-xs text-muted-foreground">total</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
