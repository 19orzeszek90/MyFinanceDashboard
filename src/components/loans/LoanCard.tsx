'use client';

import { motion } from 'framer-motion';
import { Building2, CalendarDays, ChevronRight, Paperclip } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn, calculateProgress, formatCurrency, getDaysUntil } from '@/lib/utils';
import type { Loan } from '@/types/loan';
import { LoanStatusBadge } from './LoanStatusBadge';

interface LoanCardProps {
  loan: Loan;
  index?: number;
  className?: string;
}

export function LoanCard({ loan, index = 0, className }: LoanCardProps) {
  const router = useRouter();
  const t = useTranslations('loans');
  const tc = useTranslations('common');

  const progress = calculateProgress(loan.paidPayments, loan.totalPayments);
  const daysUntil = loan.nextPaymentDate ? getDaysUntil(loan.nextPaymentDate) : null;
  const principal = loan.principalAmount ? parseFloat(loan.principalAmount) : 0;
  const total = parseFloat(loan.totalAmount);
  const interestPaidTotal = Math.max(0, total - principal);

  const getDaysLabel = (): string => {
    if (daysUntil === null) return '';
    if (daysUntil < 0) return tc('overdue', { fallback: 'overdue' });
    if (daysUntil === 0) return tc('dueToday', { fallback: 'due today' });
    if (daysUntil === 1) return tc('dueTomorrow', { fallback: 'due tomorrow' });
    return `${daysUntil} ${tc('days', { fallback: 'd' })}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      onClick={() => router.push(`/loans/${loan.id}`)}
      className={cn(
        'group cursor-pointer rounded-xl border bg-card p-5 transition-all duration-200',
        'hover:shadow-md hover:border-primary/20',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="text-sm text-muted-foreground truncate">{loan.bank}</span>
          </div>
          <h3 className="mt-1 text-base font-semibold text-foreground truncate">
            {loan.name}
          </h3>
          {!!loan.documentsCount && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Paperclip className="h-3.5 w-3.5" />
              {loan.documentsCount}
            </p>
          )}
        </div>
        <LoanStatusBadge status={loan.status} className="shrink-0" />
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t('paidPayments')}</span>
          <span className="font-medium text-foreground">
            {loan.paidPayments}/{loan.totalPayments}
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Amounts */}
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{t('remainingAmount')}</span>
        <span className="font-semibold text-foreground">
          {formatCurrency(loan.remainingAmount, loan.currency)}
        </span>
      </div>
      <div className="mt-0.5 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{t('totalAmount')}</span>
        <span className="text-muted-foreground">
          {formatCurrency(loan.totalAmount, loan.currency)}
        </span>
      </div>
      <div className="mt-0.5 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Interest paid</span>
        <span className="text-muted-foreground">
          {formatCurrency(interestPaidTotal, loan.currency)}
        </span>
      </div>

      {/* Next payment */}
      {loan.nextPaymentDate && (
        <div className="mt-3 flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{t('nextPayment')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground">
              {formatCurrency(loan.monthlyPayment, loan.currency)}
            </span>
            {daysUntil !== null && (
              <span
                className={cn(
                  'text-xs',
                  daysUntil < 0 ? 'text-destructive' : daysUntil <= 3 ? 'text-warning' : 'text-muted-foreground'
                )}
              >
                {getDaysLabel()}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Arrow indicator */}
      <div className="mt-3 flex justify-end">
        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
    </motion.div>
  );
}