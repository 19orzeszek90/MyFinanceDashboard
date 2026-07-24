'use client';

import {
  BarChart as RechartsBar,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { cn } from '@/lib/utils';

interface TooltipItem {
  name: string;
  value: number;
  color?: string;
}

interface BarChartData {
  [key: string]: string | number;
}

interface BarChartProps {
  data: BarChartData[];
  dataKey: string;
  xAxisKey: string;
  color?: string;
  currency?: string;
  locale?: string;
  className?: string;
  height?: number;
  showGrid?: boolean;
  barSize?: number;
  radius?: [number, number, number, number];
  labelFormatter?: (label: string) => string;
  tooltipItemsBuilder?: (datum: BarChartData) => TooltipItem[];
}

export function BarChart({
  data,
  dataKey,
  xAxisKey,
  color = 'var(--color-primary)',
  currency = 'PLN',
  locale = 'pl',
  className,
  height = 300,
  showGrid = true,
  barSize = 32,
  radius = [4, 4, 0, 0],
  labelFormatter,
  tooltipItemsBuilder,
}: BarChartProps) {
  const hasData = data.length > 0;

  if (!hasData) {
    return (
      <div
        className={cn(
          'flex h-[300px] items-center justify-center text-sm text-muted-foreground',
          className
        )}
      >
        Brak danych
      </div>
    );
  }

  return (
    <div className={cn(className)}>
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBar data={data}>
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-border)"
              vertical={false}
            />
          )}
          <XAxis
            dataKey={xAxisKey}
            tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-border)' }}
            tickFormatter={labelFormatter}
          />
          <YAxis
            tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) =>
              new Intl.NumberFormat(locale, {
                style: 'currency',
                currency,
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(v)
            }
          />
          <Tooltip
            content={({ active, payload, label }) => {
              const datum = payload?.[0]?.payload as BarChartData | undefined;

              return (
                <ChartTooltip
                  active={active}
                  payload={payload}
                  label={label}
                  currency={currency}
                  locale={locale}
                  items={datum && tooltipItemsBuilder ? tooltipItemsBuilder(datum) : undefined}
                />
              );
            }}
          />
          <Bar
            dataKey={dataKey}
            fill={color}
            radius={radius}
            barSize={barSize}
          />
        </RechartsBar>
      </ResponsiveContainer>
    </div>
  );
}
