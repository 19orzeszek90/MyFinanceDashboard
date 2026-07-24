'use client';

import { useStats } from '@/hooks/useStats';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { cn, formatDate } from '@/lib/utils';
import { CalendarClock, AlertTriangle, Clock } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { DEFAULT_CURRENCY } from '@/lib/constants';

export function RecentActivity() {
  const { stats, loading } = useStats();
  const t = useTranslations('dashboard');
  const locale = useLocale();

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const payments = stats.nearestPayments;

  if (!payments.length) {
    return (
      <EmptyState
        icon={CalendarClock}
        title="Brak nadchodzących płatności"
        description="Wszystkie płatności są opłacone"
      />
    );
  }

  const getDueIcon = (daysUntilDue: number) => {
    if (daysUntilDue <= 0) return AlertTriangle;
    if (daysUntilDue <= 3) return Clock;
    return CalendarClock;
  };

  const getDueStyles = (daysUntilDue: number) => {
    if (daysUntilDue <= 0)
      return 'border-l-destructive bg-destructive/5';
    if (daysUntilDue <= 3)
      return 'border-l-warning bg-warning/5';
    return 'border-l-primary bg-card';
  };

  const getDueLabel = (daysUntilDue: number) => {
    if (daysUntilDue === 0) return t('dueToday');
    if (daysUntilDue < 0) return t('overdue');
    if (daysUntilDue === 1) return t('dueTomorrow');
    return t('daysUntilDue', { days: daysUntilDue });
  };

  const getDueColor = (daysUntilDue: number) => {
    if (daysUntilDue <= 0) return 'text-destructive bg-destructive/10';
    if (daysUntilDue <= 3) return 'text-warning bg-warning/10';
    return 'text-muted-foreground bg-muted';
  };

  return (
    <div className="space-y-2">
      {payments.map((payment, index) => {
        const DueIcon = getDueIcon(payment.daysUntilDue);

        return (
          <motion.div
            key={`${payment.loanName}-${payment.dueDate}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.2 }}
            className={cn(
              'flex items-center justify-between rounded-lg border-l-4 p-3 transition-colors hover:bg-muted/50',
              getDueStyles(payment.daysUntilDue)
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full',
                  getDueColor(payment.daysUntilDue)
                )}
              >
                <DueIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {payment.loanName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(payment.dueDate, locale)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-foreground">
                <CurrencyDisplay
                  amount={payment.amount}
                  currency={DEFAULT_CURRENCY}
                  locale={locale}
                />
              </p>
              <span
                className={cn(
                  'inline-block rounded-full px-2 py-0.5 text-[10px] font-medium',
                  getDueColor(payment.daysUntilDue)
                )}
              >
                {getDueLabel(payment.daysUntilDue)}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
