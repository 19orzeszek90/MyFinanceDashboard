'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Search, Filter } from 'lucide-react';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';

interface PaymentListProps {
  payments: Payment[];
  loans: Loan[];
  loading?: boolean;
  onPaymentClick?: (payment: Payment) => void;
}

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  paid: 'bg-accent/10 text-accent',
  missed: 'bg-destructive/10 text-destructive',
  skipped: 'bg-gray-500/10 text-gray-500',
};

export function PaymentList({ payments, loans, loading = false, onPaymentClick }: PaymentListProps) {
  const t = useTranslations('payments');
  const locale = useLocale();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loanFilter, setLoanFilter] = useState<string>('all');

  const loanMap = useMemo(() => {
    const map = new Map<string, Loan>();
    loans.forEach((l) => map.set(l.id, l));
    return map;
  }, [loans]);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (loanFilter !== 'all' && p.loanId !== loanFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const loan = loanMap.get(p.loanId);
        const loanName = loan?.name.toLowerCase() || '';
        if (!loanName.includes(q)) return false;
      }
      return true;
    });
  }, [payments, statusFilter, loanFilter, search, loanMap]);

  const getLoanName = useCallback(
    (loanId: string) => loanMap.get(loanId)?.name || '—',
    [loanMap]
  );

  const getLoanCurrency = useCallback(
    (loanId: string) => loanMap.get(loanId)?.currency || 'PLN',
    [loanMap]
  );

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-muted-foreground">{t('noPayments')}</p>
        <p className="text-xs text-muted-foreground mt-1">{t('noPaymentsDesc')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('search', { fallback: 'Search by loan name...' })}
            className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="all">{t('statusLabels.all', { fallback: 'All statuses' })}</option>
          <option value="pending">{t('statusLabels.pending')}</option>
          <option value="paid">{t('statusLabels.paid')}</option>
          <option value="missed">{t('statusLabels.missed')}</option>
          <option value="skipped">{t('statusLabels.skipped')}</option>
        </select>

        <select
          value={loanFilter}
          onChange={(e) => setLoanFilter(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="all">{t('allLoans', { fallback: 'All loans' })}</option>
          {loans.map((loan) => (
            <option key={loan.id} value={loan.id}>
              {loan.name}
            </option>
          ))}
        </select>
      </div>

      {/* Payment list */}
      <div className="space-y-2">
        {filtered.map((payment) => (
          <div
            key={payment.id}
            onClick={() => onPaymentClick?.(payment)}
            className={cn(
              'flex items-center gap-4 rounded-lg border bg-card p-4 transition-all',
              'hover:shadow-sm hover:border-primary/20 cursor-pointer'
            )}
          >
            <div className="flex min-w-0 flex-1 items-center gap-4">
              {/* Installment number */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
                {payment.installmentNumber}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate">
                  {getLoanName(payment.loanId)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(payment.dueDate, locale)}
                  {payment.paidDate && ` · ${t('paidDate')}: ${formatDate(payment.paidDate, locale)}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold tabular-nums text-foreground">
                {formatCurrency(payment.amount, getLoanCurrency(payment.loanId))}
              </span>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-medium',
                  statusStyles[payment.status] || 'bg-muted text-muted-foreground'
                )}
              >
                {t(`statusLabels.${payment.status}`)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && search && (
        <div className="py-8 text-center text-sm text-muted-foreground">
          {t('noPayments')}
        </div>
      )}
    </div>
  );
}