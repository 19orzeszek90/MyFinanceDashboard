'use client';

import { cn } from '@/lib/utils';
import { Circle } from 'lucide-react';
import { useTranslations } from 'next-intl';

type LoanStatus = 'active' | 'archived' | 'paid' | 'defaulted';

interface LoanStatusBadgeProps {
  status: LoanStatus;
  className?: string;
}

const statusConfig: Record<LoanStatus, { color: string; bg: string; labelKey: string }> = {
  active: {
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    labelKey: 'status.active',
  },
  archived: {
    color: 'text-gray-500',
    bg: 'bg-gray-500/10',
    labelKey: 'status.archived',
  },
  paid: {
    color: 'text-accent',
    bg: 'bg-accent/10',
    labelKey: 'status.paid',
  },
  defaulted: {
    color: 'text-destructive',
    bg: 'bg-destructive/10',
    labelKey: 'status.defaulted',
  },
};

export function LoanStatusBadge({ status, className }: LoanStatusBadgeProps) {
  const t = useTranslations('loans');
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        config.bg,
        config.color,
        className
      )}
    >
      <Circle className="h-2 w-2 fill-current" />
      {t(config.labelKey)}
    </span>
  );
}