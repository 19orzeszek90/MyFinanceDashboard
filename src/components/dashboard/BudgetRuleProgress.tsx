'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useStats } from '@/hooks/useStats';
import { DEFAULT_CURRENCY } from '@/lib/constants';

function ProgressRow({
  label,
  target,
  actual,
  utilization,
  remaining,
  locale,
  overText,
  remainingText,
}: {
  label: string;
  target: number;
  actual: number;
  utilization: number;
  remaining: number;
  locale: string;
  overText: string;
  remainingText: string;
}) {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: DEFAULT_CURRENCY,
  });
  const clamped = Math.max(0, Math.min(100, utilization));
  const overBudget = remaining < 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">{formatter.format(actual)} / {formatter.format(target)}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${overBudget ? 'bg-destructive' : 'bg-primary'}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <p className={`text-xs ${overBudget ? 'text-destructive' : 'text-muted-foreground'}`}>
        {overBudget ? `${formatter.format(Math.abs(remaining))} ${overText}` : `${formatter.format(remaining)} ${remainingText}`} ({utilization}%)
      </p>
    </div>
  );
}

export function BudgetRuleProgress() {
  const { stats, loading } = useStats();
  const t = useTranslations('dashboard');
  const locale = useLocale();

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  if (stats.monthlyIncomeTotal <= 0) {
    return (
      <p className="text-sm text-muted-foreground">{t('budgetNoIncome')}</p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t('budgetIncomeTotal')}: {new Intl.NumberFormat(locale, { style: 'currency', currency: DEFAULT_CURRENCY }).format(stats.monthlyIncomeTotal)}
      </p>
      <ProgressRow
        label={t('budgetBucketLabels.needs')}
        target={stats.budgetRule.targets.needs}
        actual={stats.budgetRule.actual.needs}
        utilization={stats.budgetRule.utilization.needs}
        remaining={stats.budgetRule.remaining.needs}
        locale={locale}
        overText={t('budgetOverTarget')}
        remainingText={t('budgetRemaining')}
      />
      <ProgressRow
        label={t('budgetBucketLabels.wants')}
        target={stats.budgetRule.targets.wants}
        actual={stats.budgetRule.actual.wants}
        utilization={stats.budgetRule.utilization.wants}
        remaining={stats.budgetRule.remaining.wants}
        locale={locale}
        overText={t('budgetOverTarget')}
        remainingText={t('budgetRemaining')}
      />
      <ProgressRow
        label={t('budgetBucketLabels.savings')}
        target={stats.budgetRule.targets.savings}
        actual={stats.budgetRule.actual.savings}
        utilization={stats.budgetRule.utilization.savings}
        remaining={stats.budgetRule.remaining.savings}
        locale={locale}
        overText={t('budgetOverTarget')}
        remainingText={t('budgetRemaining')}
      />
    </div>
  );
}