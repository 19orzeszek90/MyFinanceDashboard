'use client';

import { useStats } from '@/hooks/useStats';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { StatCard } from './StatCard';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import {
  Wallet,
  TrendingUp,
  CalendarClock,
  CreditCard,
  House,
  PiggyBank,
  Landmark,
  CircleDollarSign,
  Banknote,
  Briefcase,
} from 'lucide-react';
import { DEFAULT_CURRENCY } from '@/lib/constants';

export function StatsGrid() {
  const { stats, loading } = useStats();
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const currency = DEFAULT_CURRENCY;

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="h-[120px] animate-pulse rounded-xl bg-muted"
          />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <StatCard
        icon={CircleDollarSign}
        label={t('freeMoney')}
        value={
          <CurrencyDisplay
            amount={stats.freeMoneyThisMonth}
            currency={currency}
            locale={locale}
          />
        }
        description={t('freeMoneyDesc')}
        accentColor={stats.freeMoneyThisMonth < 0 ? 'destructive' : 'primary'}
      />
      <StatCard
        icon={Wallet}
        label={t('freeMoneyPerDay')}
        value={
          <CurrencyDisplay
            amount={stats.freeMoneyPerDay}
            currency={currency}
            locale={locale}
          />
        }
        description={t('freeMoneyPerDayDesc', { days: stats.daysUntilSalary })}
        accentColor={stats.freeMoneyPerDay < 0 ? 'destructive' : 'warning'}
      />
      <StatCard
        icon={PiggyBank}
        label={t('availableFundsNow')}
        value={
          <CurrencyDisplay
            amount={stats.availableFundsNow}
            currency={currency}
            locale={locale}
          />
        }
        description={t('availableFundsNowDesc')}
        accentColor="accent"
      />
      <StatCard
        icon={Landmark}
        label={t('upcomingUnpaidThisMonth')}
        value={
          <CurrencyDisplay
            amount={stats.upcomingUnpaidThisMonth}
            currency={currency}
            locale={locale}
          />
        }
        description={`${t('monthlyLoanCostsShort')}: ${new Intl.NumberFormat(locale, { style: 'currency', currency }).format(stats.upcomingLoanPaymentsThisMonth)} • ${t('monthlyRecurringCosts')}: ${new Intl.NumberFormat(locale, { style: 'currency', currency }).format(stats.upcomingRecurringThisMonth)}`}
        accentColor="warning"
      />
      <StatCard
        icon={Wallet}
        label={t('totalDebt')}
        value={
          <CurrencyDisplay
            amount={stats.totalDebt}
            currency={currency}
            locale={locale}
          />
        }
        description={`${t('totalOriginal')}: ${new Intl.NumberFormat(locale, { style: 'currency', currency }).format(stats.totalOriginal)}`}
        accentColor="destructive"
      />
      <StatCard
        icon={TrendingUp}
        label={t('paidProgress')}
        value={`${stats.paidPercentage}%`}
        description={`${t('totalPaid')}: ${new Intl.NumberFormat(locale, {
          style: 'currency',
          currency,
        }).format(stats.totalPaid)}`}
        accentColor="accent"
      />
      <StatCard
        icon={House}
        label={t('monthlyRecurringCosts')}
        value={
          <CurrencyDisplay
            amount={stats.monthlyRecurringCosts}
            currency={currency}
            locale={locale}
          />
        }
        description={t('monthlyRecurringCostsDesc')}
        accentColor="warning"
      />
      <StatCard
        icon={CreditCard}
        label={t('totalFixedCosts')}
        value={
          <CurrencyDisplay
            amount={stats.monthlyFixedCosts}
            currency={currency}
            locale={locale}
          />
        }
        description={`${t('monthlyLoanCostsShort')}: ${new Intl.NumberFormat(locale, {
          style: 'currency',
          currency,
        }).format(stats.monthlyLoanObligations)}`}
        accentColor="primary"
      />
      <StatCard
        icon={CalendarClock}
        label={t('nextPayment')}
        value={
          stats.nextPaymentAmount != null ? (
            <CurrencyDisplay
              amount={stats.nextPaymentAmount}
              currency={currency}
              locale={locale}
            />
          ) : (
            '—'
          )
        }
        description={
          stats.nextPaymentDate
            ? new Intl.DateTimeFormat(locale, {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              }).format(new Date(stats.nextPaymentDate + 'T00:00:00'))
            : t('noData', {})
        }
        accentColor="accent"
      />
      <StatCard
        icon={Banknote}
        label={t('savingsTotal')}
        value={
          <CurrencyDisplay
            amount={stats.savingsTotal}
            currency={currency}
            locale={locale}
          />
        }
        description={t('totalOriginal')}
        accentColor="accent"
      />
      <StatCard
        icon={Briefcase}
        label={t('pensionSavingsTotal')}
        value={
          <CurrencyDisplay
            amount={stats.pensionSavingsTotal}
            currency={currency}
            locale={locale}
          />
        }
        description={t('pensionSavingsDesc')}
        accentColor="accent"
      />
    </div>
  );
}
