'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { CalendarDays, List, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePayments } from '@/hooks/usePayments';
import { useLoans } from '@/hooks/useLoans';
import { PageHeader } from '@/components/shared/PageHeader';
import { PaymentCalendar } from '@/components/payments/PaymentCalendar';
import { PaymentList } from '@/components/payments/PaymentList';
import { BulkPaymentDialog } from '@/components/payments/BulkPaymentDialog';
import { PaymentEditDialog } from '@/components/payments/PaymentForm';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';

type ViewMode = 'calendar' | 'list';

export function ClientPaymentsPage() {
  const t = useTranslations('payments');
  const { payments, loading: paymentsLoading, refetch, bulkMarkPaid, updatePayment } = usePayments({ limit: 100 });
  const { loans, loading: loansLoading } = useLoans({ limit: 100 });

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const loanMap = useMemo(() => {
    const map = new Map<string, Loan>();
    loans.forEach((l) => map.set(l.id, l));
    return map;
  }, [loans]);

  const loading = paymentsLoading || loansLoading;

  const handlePaymentClick = useCallback((payment: Payment) => {
    setEditingPayment(payment);
  }, []);

  const handleBulkMark = useCallback(
    async (paymentIds: string[], paidDate?: string) => {
      await bulkMarkPaid(paymentIds, paidDate);
    },
    [bulkMarkPaid]
  );

  const currentLoan = editingPayment
    ? loanMap.get(editingPayment.loanId) || null
    : null;

  return (
    <div>
      <PageHeader
        title={t('title')}
        actions={[
          {
            label: t('bulkMark'),
            icon: CheckSquare,
            variant: 'secondary',
            onClick: () => setBulkOpen(true),
          },
        ]}
      />

      {/* View toggle */}
      <div className="mb-4 flex items-center gap-2">
        <div className="flex rounded-lg border border-input overflow-hidden">
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'flex items-center gap-2 px-3 py-2 text-sm transition-colors',
              viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
            )}
          >
            <List className="h-4 w-4" />
            {t('schedule')}
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={cn(
              'flex items-center gap-2 px-3 py-2 text-sm transition-colors',
              viewMode === 'calendar' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
            )}
          >
            <CalendarDays className="h-4 w-4" />
            {t('paymentCalendar')}
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'calendar' ? (
        <PaymentCalendar
          payments={payments}
          loans={loans}
          onPaymentClick={handlePaymentClick}
        />
      ) : (
        <PaymentList
          payments={payments}
          loans={loans}
          loading={loading}
          onPaymentClick={handlePaymentClick}
        />
      )}

      {/* Payment edit dialog */}
      {editingPayment && currentLoan && (
        <PaymentEditDialog
          payment={editingPayment}
          loan={currentLoan}
          open={!!editingPayment}
          onClose={() => {
            setEditingPayment(null);
            refetch();
          }}
        />
      )}

      {/* Bulk payment dialog */}
      <BulkPaymentDialog
        open={bulkOpen}
        onClose={() => {
          setBulkOpen(false);
          refetch();
        }}
        payments={payments.filter((p) => p.status === 'pending')}
        loanMap={loanMap}
        onBulkMark={handleBulkMark}
      />
    </div>
  );
}