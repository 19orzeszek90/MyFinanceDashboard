'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useLoans } from '@/hooks/useLoans';
import { usePayments } from '@/hooks/usePayments';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoanForm } from '@/components/loans/LoanForm';
import { ObligationDocumentsPanel } from '@/components/shared/ObligationDocumentsPanel';
import { toast } from 'sonner';
import type { CreateLoanInput } from '@/lib/validation';
import type { Loan } from '@/types/loan';

export function ClientNewLoanPage() {
  const t = useTranslations('loans');
  const tc = useTranslations('common');
  const router = useRouter();
  const { createLoan } = useLoans();
  const { markAsPaid } = usePayments();
  const [newLoan, setNewLoan] = useState<Loan | null>(null);

  const handleSubmit = async (data: CreateLoanInput, paidInstallments?: number[]) => {
    try {
      const response = await createLoan(data);
      const loan = response?.data || response;
      
      if (loan?.payments && paidInstallments?.length) {
        console.log('[Loan Creation] Marking installments as paid:', paidInstallments);
        for (const installmentNumber of paidInstallments) {
          const payment = loan.payments.find(
            (p: any) => p.installmentNumber === installmentNumber
          );
          if (payment) {
            console.log(`[Loan Creation] Marking payment ${payment.id} as paid`);
            await markAsPaid(payment.id);
          } else {
            console.warn(`[Loan Creation] Payment not found for installment ${installmentNumber}`);
          }
        }
      } else {
        console.log('[Loan Creation] No payments to mark as paid', { loan, paidInstallments });
      }
      
      setNewLoan(loan);
    } catch (err) {
      console.error('[Loan Creation] Error:', err);
      toast.error('Failed to create loan or mark payments as paid');
    }
  };

  if (newLoan) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader
          title={t('loanCreated')}
          showBack
          backHref="/loans"
        />
        
        <div className="rounded-xl border bg-card p-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">{newLoan.name}</h2>
            <p className="text-sm text-muted-foreground">{t('addDocumentsForLoan')}</p>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <ObligationDocumentsPanel
            ownerType="loan"
            ownerId={newLoan.id}
            defaultOpen
            title={t('documents')}
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/loans/${newLoan.id}`)}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t('viewLoan')}
          </button>
          <button
            onClick={() => router.push('/loans')}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            {tc('backToList')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={t('addNew')}
        showBack
        backHref="/loans"
      />
      <div className="rounded-xl border bg-card p-6">
        <LoanForm
          onSubmit={handleSubmit}
          onCancel={() => router.push('/loans')}
        />
      </div>
    </div>
  );
}