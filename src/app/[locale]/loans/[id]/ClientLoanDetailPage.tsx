'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Archive, Trash2, Loader2, Pencil, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useLoan, useLoans } from '@/hooks/useLoans';
import { usePayments } from '@/hooks/usePayments';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoanForm } from '@/components/loans/LoanForm';
import { LoanStatusBadge } from '@/components/loans/LoanStatusBadge';
import { AmortizationTable } from '@/components/payments/AmortizationTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { ObligationDocumentsPanel } from '@/components/shared/ObligationDocumentsPanel';
import type { CreateLoanInput } from '@/lib/validation';

interface ClientLoanDetailPageProps {
  id: string;
}

export function ClientLoanDetailPage({ id }: ClientLoanDetailPageProps) {
  const t = useTranslations('loans');
  const tc = useTranslations('common');
  const router = useRouter();
  const { loan, loading: loanLoading, error: loanError, refetch: refetchLoan } = useLoan(id);
  const { updateLoan, archiveLoan, deleteLoan } = useLoans();
  const { payments, loading: paymentsLoading, refetch: refetchPayments } = usePayments({
    loanId: id,
    limit: 1000,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'archive' | 'delete' | null>(null);

  const handleCopyAccountNumber = useCallback(async () => {
    if (!loan?.accountNumber) return;

    try {
      await navigator.clipboard.writeText(loan.accountNumber);
      toast.success(tc('success'), {
        description: tc('copied'),
      });
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    }
  }, [loan?.accountNumber, tc]);

  const handleUpdate = useCallback(
    async (data: CreateLoanInput) => {
      setIsSaving(true);
      try {
        await updateLoan(id, data);
        await refetchLoan();
        await refetchPayments();
        toast.success(tc('success'));
        setIsEditing(false);
      } catch (err) {
        toast.error(tc('error'), {
          description: err instanceof Error ? err.message : tc('unknown'),
        });
      } finally {
        setIsSaving(false);
      }
    },
    [id, updateLoan, refetchLoan, refetchPayments, tc]
  );

  const handleArchive = useCallback(async () => {
    try {
      await archiveLoan(id);
      toast.success(t('archived'));
      router.push('/loans');
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setConfirmAction(null);
    }
  }, [id, archiveLoan, t, tc, router]);

  const handleDelete = useCallback(async () => {
    try {
      await deleteLoan(id);
      toast.success(tc('success'));
      router.push('/loans');
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setConfirmAction(null);
    }
  }, [id, deleteLoan, tc, router]);

  if (loanLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (loanError || !loan) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg font-medium text-destructive">{tc('error')}</p>
        <p className="mt-1 text-sm text-muted-foreground">{loanError || 'Loan not found'}</p>
        <button
          onClick={() => router.push('/loans')}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          {tc('back')}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Header with status and actions */}
      <div>
        <PageHeader
          title={loan.name}
          showBack
          backHref="/loans"
          actions={isEditing 
            ? []
            : [
                { label: tc('edit'), icon: Pencil, onClick: () => setIsEditing(true) },
                { label: t('archive'), icon: Archive, variant: 'secondary', onClick: () => setConfirmAction('archive'), disabled: loan.status === 'archived' || loan.status === 'paid' },
                { label: tc('delete'), icon: Trash2, variant: 'secondary', onClick: () => setConfirmAction('delete') },
              ]
          }
        />
        <div className="-mt-4 mb-2">
          <LoanStatusBadge status={loan.status} />
        </div>
      </div>

      {/* Loan details */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          {isEditing ? t('editLoan') : t('loanDetails')}
        </h2>

        {!isEditing && loan.accountNumber && (
          <div className="mb-6 rounded-xl border border-border/60 bg-muted/20 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{t('paymentDetails')}</p>
                <p className="text-xs text-muted-foreground">{t('accountNumberHelp')}</p>
              </div>
              <button
                type="button"
                onClick={handleCopyAccountNumber}
                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <Copy className="h-4 w-4" />
                {tc('copy')}
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{t('bank')}</p>
                <p className="mt-1 text-sm font-medium text-foreground">{loan.bank}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{t('accountNumber')}</p>
                <p className="mt-1 break-all font-mono text-sm text-foreground">{loan.accountNumber}</p>
              </div>
            </div>
          </div>
        )}

        <LoanForm
          initialData={loan}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
          isLoading={isSaving}
          readOnly={!isEditing}
        />
      </div>

      {/* Amortization schedule */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          {t('schedule')}
        </h2>
        <AmortizationTable
          payments={payments}
          loan={loan}
          loading={paymentsLoading}
        />
      </div>

      <ObligationDocumentsPanel
        ownerType="loan"
        ownerId={loan.id}
        defaultOpen
        title={t('documents')}
      />

      {/* Confirmation dialogs */}
      <ConfirmDialog
        open={confirmAction === 'archive'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleArchive}
        title={t('archive')}
        description={t('confirmArchive')}
        variant="archive"
        confirmLabel={t('archive')}
      />

      <ConfirmDialog
        open={confirmAction === 'delete'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleDelete}
        title={tc('delete')}
        description={t('confirmDelete')}
        variant="destructive"
        confirmLabel={tc('delete')}
      />
    </div>
  );
}