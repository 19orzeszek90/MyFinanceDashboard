'use client';

import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

interface ChartTooltipItem {
  name: string;
  value: number;
  color?: string;
  prefix?: string;
  suffix?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  items?: ChartTooltipItem[];
  currency?: string;
  locale?: string;
  labelFormatter?: (label: string) => string;
  valueFormatter?: (value: number) => string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  items: propItems,
  currency = 'PLN',
  locale = 'pl',
  labelFormatter,
  valueFormatter,
}: ChartTooltipProps) {
  if (!active || (!payload?.length && !propItems?.length)) return null;

  const items: ChartTooltipItem[] = propItems ?? [];

  if (payload?.length && !propItems) {
    for (const entry of payload) {
      items.push({
        name: entry.name ?? entry.dataKey ?? '',
        value: entry.value as number,
        color: entry.color ?? entry.fill,
      });
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg backdrop-blur-sm">
      {label && (
        <p className="mb-1 text-xs font-medium text-muted-foreground">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      <div className="space-y-1">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2 text-sm">
            {item.color && (
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
            )}
            <span className="text-muted-foreground">{item.name}</span>
            <span className="font-semibold text-foreground">
              {valueFormatter
                ? valueFormatter(item.value)
                : formatCurrency(item.value, currency, locale)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
