'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Landmark, Paperclip, Pencil, Repeat2, Trash2 } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatCurrency } from '@/lib/utils';
import type { RecurringExpense } from '@/types/recurring-expense';

interface RecurringExpenseListProps {
  expenses: RecurringExpense[];
  loading?: boolean;
  onEdit: (expense: RecurringExpense) => void;
  onDelete: (expense: RecurringExpense) => void;
}

export function RecurringExpenseList({ expenses, loading = false, onEdit, onDelete }: RecurringExpenseListProps) {
  const t = useTranslations('obligations');
  const locale = useLocale();
  const [documentsCountByExpenseId, setDocumentsCountByExpenseId] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchDocumentsCounts() {
      if (!expenses.length) {
        setDocumentsCountByExpenseId({});
        return;
      }
      try {
        const params = new URLSearchParams({
          ownerType: 'recurring_expense',
          ownerIds: expenses.map((expense) => expense.id).join(','),
        });
        const res = await fetch(`/api/obligation-documents/counts?${params.toString()}`);
        if (!res.ok) return;
        const json = await res.json();
        setDocumentsCountByExpenseId(json.data || {});
      } catch {
        setDocumentsCountByExpenseId({});
      }
    }

    fetchDocumentsCounts();
  }, [expenses]);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (!expenses.length) {
    return (
      <EmptyState
        icon={Repeat2}
        title={t('noExpenses')}
        description={t('noExpensesDesc')}
      />
    );
  }

  return (
    <div className="space-y-3">
      {expenses.map((expense) => (
        <div key={expense.id} className="rounded-xl border bg-card p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div>
                <p className="text-sm font-semibold text-foreground inline-flex items-center gap-1.5">
                  <span>{expense.name}</span>
                  {(documentsCountByExpenseId[expense.id] || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
                      <Paperclip className="h-3.5 w-3.5" />
                      {documentsCountByExpenseId[expense.id]}
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {expense.vendor || t('noVendor')}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {t('dueDayLabel', { day: expense.dueDay })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Landmark className="h-3.5 w-3.5" />
                  {expense.accountNumber || '—'}
                </span>
                <span>{t(`statusLabels.${expense.status}`)}</span>
                <span>{t(`budgetBucketLabels.${expense.budgetBucket}`)}</span>
                {expense.isAutopay && <span>{t('isAutopay')}</span>}
              </div>
            </div>

            <div className="flex items-start gap-3 sm:text-right">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {formatCurrency(expense.amount, expense.currency, locale)}
                </p>
                <p className="text-xs text-muted-foreground">{expense.category || '—'}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => onEdit(expense)} className="rounded p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => onDelete(expense)} className="rounded p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}