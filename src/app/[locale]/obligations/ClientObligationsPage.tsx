'use client';

import { useMemo, useCallback, useState } from 'react';
import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { CalendarDays, CheckSquare, List, Plus, Repeat2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { usePayments } from '@/hooks/usePayments';
import { useLoans } from '@/hooks/useLoans';
import { useRecurringExpenses } from '@/hooks/useRecurringExpenses';
import { PageHeader } from '@/components/shared/PageHeader';
import { PaymentCalendar } from '@/components/payments/PaymentCalendar';
import { PaymentList } from '@/components/payments/PaymentList';
import { BulkPaymentDialog } from '@/components/payments/BulkPaymentDialog';
import { PaymentEditDialog } from '@/components/payments/PaymentForm';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { ObligationDocumentsPanel } from '@/components/shared/ObligationDocumentsPanel';
import { RecurringExpenseList } from '@/components/obligations/RecurringExpenseList';
import { RecurringExpenseForm } from '@/components/obligations/RecurringExpenseForm';
import { DEFAULT_CURRENCY } from '@/lib/constants';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';
import type { RecurringExpense } from '@/types/recurring-expense';
import type { CreateRecurringExpenseInput } from '@/lib/validation';

type Section = 'loanInstallments' | 'recurringExpenses';
type InstallmentViewMode = 'calendar' | 'list';

export function ClientObligationsPage() {
  const t = useTranslations('obligations');
  const tc = useTranslations('common');
  const tp = useTranslations('payments');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { payments, loading: paymentsLoading, refetch: refetchPayments, bulkMarkPaid } = usePayments({ limit: 100 });
  const { loans, loading: loansLoading } = useLoans({ limit: 100 });
  const {
    recurringExpenses,
    loading: recurringExpensesLoading,
    createRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
  } = useRecurringExpenses({ limit: 100 });

  const [section, setSection] = useState<Section>('recurringExpenses');
  const [viewMode, setViewMode] = useState<InstallmentViewMode>('list');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<RecurringExpense | null>(null);
  const [expenseToDelete, setExpenseToDelete] = useState<RecurringExpense | null>(null);
  const [isSavingExpense, setIsSavingExpense] = useState(false);
  const [isDeletingExpense, setIsDeletingExpense] = useState(false);
  const [newExpenseForDocuments, setNewExpenseForDocuments] = useState<RecurringExpense | null>(null);

  const loanMap = useMemo(() => {
    const map = new Map<string, Loan>();
    loans.forEach((loan) => map.set(loan.id, loan));
    return map;
  }, [loans]);

  const loading = paymentsLoading || loansLoading;
  const currentLoan = editingPayment ? loanMap.get(editingPayment.loanId) || null : null;

  const summary = useMemo(() => {
    const now = new Date();
    const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthEndDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    const upcomingLoanPayments = payments.filter((payment) => {
      if (payment.status !== 'pending') return false;
      const due = new Date(`${payment.dueDate}T00:00:00`);
      return due >= todayDate && due.getMonth() === now.getMonth() && due.getFullYear() === now.getFullYear();
    });

    const upcomingLoanTotal = upcomingLoanPayments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);

    const upcomingRecurringItems = recurringExpenses.filter((expense) => {
      if (expense.status !== 'active') return false;
      if (expense.dueDay < now.getDate() || expense.dueDay > monthEndDay) return false;

      const start = new Date(`${expense.startDate}T00:00:00`);
      const end = expense.endDate ? new Date(`${expense.endDate}T00:00:00`) : null;
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      return start <= monthEnd && (!end || end >= monthStart);
    });

    const upcomingRecurringTotal = upcomingRecurringItems.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

    return {
      loanTotal: upcomingLoanTotal,
      recurringTotal: upcomingRecurringTotal,
      recurringItems: upcomingRecurringItems,
    };
  }, [payments, recurringExpenses]);

  const currencyFormatter = new Intl.NumberFormat(locale, { style: 'currency', currency: DEFAULT_CURRENCY });

  const handlePaymentClick = useCallback((payment: Payment) => {
    setEditingPayment(payment);
  }, []);

  const handleBulkMark = useCallback(async (paymentIds: string[], paidDate?: string) => {
    await bulkMarkPaid(paymentIds, paidDate);
  }, [bulkMarkPaid]);

  const handleExpenseSubmit = useCallback(async (data: CreateRecurringExpenseInput) => {
    setIsSavingExpense(true);
    try {
      if (editingExpense) {
        await updateRecurringExpense(editingExpense.id, data);
        toast.success(tc('success'));
        setExpenseFormOpen(false);
        setEditingExpense(null);
      } else {
        const response = await createRecurringExpense(data);
        const createdExpense = response?.data || response;
        toast.success(tc('success'));
        setExpenseFormOpen(false);
        setEditingExpense(null);
        setNewExpenseForDocuments(createdExpense);
      }
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setIsSavingExpense(false);
    }
  }, [createRecurringExpense, editingExpense, tc, updateRecurringExpense]);

  const handleDeleteExpense = useCallback(async () => {
    if (!expenseToDelete) return;

    setIsDeletingExpense(true);
    try {
      await deleteRecurringExpense(expenseToDelete.id);
      toast.success(tc('success'));
      setExpenseToDelete(null);
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setIsDeletingExpense(false);
    }
  }, [deleteRecurringExpense, expenseToDelete, tc]);

  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setSection('recurringExpenses');
      setEditingExpense(null);
      setExpenseFormOpen(true);
    }
  }, [searchParams]);

  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={section === 'loanInstallments'
          ? [{ label: tp('bulkMark'), icon: CheckSquare, variant: 'secondary', onClick: () => setBulkOpen(true) }]
          : [{ label: t('addExpense'), icon: Plus, onClick: () => { setEditingExpense(null); setExpenseFormOpen(true); } }]}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSection('recurringExpenses')}
          className={cn(
            'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            section === 'recurringExpenses' ? 'bg-primary text-primary-foreground' : 'border bg-background text-muted-foreground hover:text-foreground'
          )}
        >
          {t('recurringExpenses')}
        </button>
        <button
          onClick={() => setSection('loanInstallments')}
          className={cn(
            'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            section === 'loanInstallments' ? 'bg-primary text-primary-foreground' : 'border bg-background text-muted-foreground hover:text-foreground'
          )}
        >
          {t('loanInstallments')}
        </button>
      </div>

      {section === 'loanInstallments' && (
        <>
          <div className="mb-4 flex items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border border-input">
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-sm transition-colors',
                  viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
                )}
              >
                <List className="h-4 w-4" />
                {tp('schedule')}
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-sm transition-colors',
                  viewMode === 'calendar' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
                )}
              >
                <CalendarDays className="h-4 w-4" />
                {tp('paymentCalendar')}
              </button>
            </div>
          </div>

          {viewMode === 'calendar' ? (
            <PaymentCalendar payments={payments} loans={loans} onPaymentClick={handlePaymentClick} />
          ) : (
            <PaymentList payments={payments} loans={loans} loading={loading} onPaymentClick={handlePaymentClick} />
          )}
        </>
      )}

      {section === 'recurringExpenses' && (
        <RecurringExpenseList
          expenses={recurringExpenses}
          loading={recurringExpensesLoading}
          onEdit={(expense) => {
            setEditingExpense(expense);
            setExpenseFormOpen(true);
          }}
          onDelete={setExpenseToDelete}
        />
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-foreground">{t('summaryLoanTitle')}</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {currencyFormatter.format(summary.loanTotal)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('summaryLoanDescription')}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-foreground">{t('summaryRecurringTitle')}</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {currencyFormatter.format(summary.recurringTotal)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {summary.recurringItems.length > 0
              ? summary.recurringItems
                  .map((expense) => `${expense.name} (${t('summaryDueDay', { day: expense.dueDay })}: ${currencyFormatter.format(parseFloat(expense.amount))})`)
                  .join(', ')
              : t('summaryNoRecurring')}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        {t('summaryCombined', {
          loans: currencyFormatter.format(summary.loanTotal),
          recurring: currencyFormatter.format(summary.recurringTotal),
        })}
      </div>

      {editingPayment && currentLoan && (
        <PaymentEditDialog
          payment={editingPayment}
          loan={currentLoan}
          open={!!editingPayment}
          onClose={() => {
            setEditingPayment(null);
            refetchPayments();
          }}
        />
      )}

      <BulkPaymentDialog
        open={bulkOpen}
        onClose={() => {
          setBulkOpen(false);
          refetchPayments();
        }}
        payments={payments.filter((payment) => payment.status === 'pending')}
        loanMap={loanMap}
        onBulkMark={handleBulkMark}
      />

      <RecurringExpenseForm
        open={expenseFormOpen}
        initialData={editingExpense}
        onClose={() => {
          setExpenseFormOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleExpenseSubmit}
        isSubmitting={isSavingExpense}
      />

      {newExpenseForDocuments && (
        <div className="rounded-xl border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">{t('addDocuments')}</h2>
            <button
              onClick={() => setNewExpenseForDocuments(null)}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {tc('close')}
            </button>
          </div>
          <ObligationDocumentsPanel
            ownerType="recurring_expense"
            ownerId={newExpenseForDocuments.id}
            title={t('documents')}
          />
        </div>
      )}

      <ConfirmDialog
        open={!!expenseToDelete}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={handleDeleteExpense}
        title={t('deleteExpenseTitle')}
        description={t('deleteExpenseDescription')}
        confirmLabel={tc('delete')}
        variant="destructive"
        isLoading={isDeletingExpense}
      />
    </div>
  );
}