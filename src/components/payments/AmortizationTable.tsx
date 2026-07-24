'use client';

import { useMemo, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Pencil } from 'lucide-react';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';
import { PaymentEditDialog } from './PaymentForm';

interface AmortizationTableProps {
  payments: Payment[];
  loan: Loan;
  loading?: boolean;
}

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  paid: 'bg-accent/10 text-accent',
  missed: 'bg-destructive/10 text-destructive',
  skipped: 'bg-gray-500/10 text-gray-500',
};

export function AmortizationTable({ payments, loan, loading = false }: AmortizationTableProps) {
  const t = useTranslations('payments');
  const locale = useLocale();
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const sortedPayments = useMemo(
    () => [...payments].sort((a, b) => a.installmentNumber - b.installmentNumber),
    [payments]
  );

  const handleEdit = useCallback((payment: Payment) => {
    setEditingPayment(payment);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setEditingPayment(null);
  }, []);

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-10 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm text-muted-foreground">{t('noPayments')}</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground w-16">
                  #
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('dueDate')}
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('amount')}
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('statusLabels.pending')}
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground w-16">
                  {t('editPayment', { fallback: 'Edit' })}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sortedPayments.map((payment) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const isOverdue =
                  payment.status === 'pending' &&
                  new Date(payment.dueDate + 'T00:00:00') < today;
                return (
                  <tr
                    key={payment.id}
                    className={cn(
                      'transition-colors hover:bg-muted/30 cursor-pointer',
                      payment.status === 'paid' && 'opacity-70',
                      isOverdue && 'bg-destructive/5'
                    )}
                    onClick={() => handleEdit(payment)}
                  >
                    <td className="px-4 py-3 text-sm font-mono text-muted-foreground">
                      {payment.installmentNumber}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">
                      <span
                        className={cn(
                          isOverdue ? 'text-destructive font-medium' : ''
                        )}
                      >
                        {formatDate(payment.dueDate, locale)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-right tabular-nums font-medium text-foreground">
                      {formatCurrency(payment.amount, loan.currency)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium',
                          statusStyles[payment.status] || 'bg-muted text-muted-foreground'
                        )}
                      >
                        {t(`statusLabels.${payment.status}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(payment);
                        }}
                        className="rounded p-1.5 transition-colors hover:bg-muted text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editingPayment && (
        <PaymentEditDialog
          payment={editingPayment}
          loan={loan}
          open={!!editingPayment}
          onClose={handleCloseEdit}
        />
      )}
    </>
  );
}