'use client';

import { useMemo } from 'react';
import { useLoans } from '@/hooks/useLoans';
import { useTranslations, useLocale } from 'next-intl';
import { ProgressBar } from '@/components/charts/ProgressBar';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { calculateProgress } from '@/lib/utils';
import { Banknote } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { DEFAULT_CURRENCY } from '@/lib/constants';

export function DebtOverview() {
  const { loans, loading } = useLoans({ status: 'active', limit: 100 });
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const currency = DEFAULT_CURRENCY;

  const sortedLoans = useMemo(() => {
    const toNumber = (value: string | number | null | undefined, fallback = 0) => {
      const parsed = typeof value === 'number' ? value : parseFloat(String(value ?? ''));
      return Number.isFinite(parsed) ? parsed : fallback;
    };

    const getPaidPercent = (loan: (typeof loans)[number]) => {
      if (loan.totalPayments > 0) {
        return loan.paidPayments / loan.totalPayments;
      }

      const total = toNumber(loan.totalAmount, 0);
      const remaining = toNumber(loan.remainingAmount, total);
      return total > 0 ? (total - remaining) / total : 0;
    };

    return [...loans].sort((a, b) => {
      const aPaidPercent = getPaidPercent(a);
      const bPaidPercent = getPaidPercent(b);
      if (aPaidPercent !== bPaidPercent) {
        return bPaidPercent - aPaidPercent;
      }

      const aInstallmentsLeft = Math.max(0, a.totalPayments - a.paidPayments);
      const bInstallmentsLeft = Math.max(0, b.totalPayments - b.paidPayments);
      if (aInstallmentsLeft !== bInstallmentsLeft) {
        return aInstallmentsLeft - bInstallmentsLeft;
      }

      const aRemaining = toNumber(a.remainingAmount, Number.MAX_SAFE_INTEGER);
      const bRemaining = toNumber(b.remainingAmount, Number.MAX_SAFE_INTEGER);
      if (aRemaining !== bRemaining) {
        return aRemaining - bRemaining;
      }

      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [loans]);

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (!loans.length) {
    return (
      <EmptyState
        icon={Banknote}
        title={t('noLoansYet')}
        description={t('addFirstLoan')}
      />
    );
  }

  return (
    <div className="space-y-5">
      {sortedLoans.map((loan) => {
        const total = parseFloat(loan.totalAmount);
        const remaining = parseFloat(loan.remainingAmount);
        const paid = total - remaining;
        const progress = calculateProgress(paid, total);

        return (
          <div key={loan.id} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                {loan.name}
              </span>
              <span className="text-xs text-muted-foreground">
                <CurrencyDisplay
                  amount={remaining}
                  currency={loan.currency || currency}
                  locale={locale}
                />{' '}
                /{' '}
                <CurrencyDisplay
                  amount={total}
                  currency={loan.currency || currency}
                  locale={locale}
                />
              </span>
            </div>
            <ProgressBar
              value={progress}
              size="sm"
              color={progress >= 75 ? 'accent' : progress >= 40 ? 'primary' : 'warning'}
              showPercentage={false}
            />
          </div>
        );
      })}
    </div>
  );
}
