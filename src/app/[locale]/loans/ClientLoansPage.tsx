'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { X, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams } from 'next/navigation';
import { useLoans } from '@/hooks/useLoans';
import { usePayments } from '@/hooks/usePayments';
import { PageHeader } from '@/components/shared/PageHeader';
import { LoanList } from '@/components/loans/LoanList';
import { LoanForm } from '@/components/loans/LoanForm';
import type { CreateLoanInput } from '@/lib/validation';

export function ClientLoansPage() {
  const t = useTranslations('loans');
  const tc = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loans, total, loading, error, refetch, createLoan } = useLoans();
  const { markAsPaid } = usePayments();
  const [openCreate, setOpenCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setOpenCreate(true);
    }
  }, [searchParams]);

  const handleCreateLoan = async (data: CreateLoanInput, paidInstallments?: number[]) => {
    setCreating(true);
    try {
      const response = await createLoan(data);
      const loan = response?.data || response;
      if (loan?.payments && paidInstallments?.length) {
        for (const installmentNumber of paidInstallments) {
          const payment = loan.payments.find((p: any) => p.installmentNumber === installmentNumber);
          if (payment?.id) {
            await markAsPaid(payment.id);
          }
        }
      }

      toast.success(tc('success'));
      setOpenCreate(false);
      router.replace('/loans');
      await refetch();
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={t('title')}
        actions={[
          {
            label: t('addNew'),
            icon: Plus,
            onClick: () => setOpenCreate(true),
          },
        ]}
      />
      <LoanList
        loans={loans}
        total={total}
        loading={loading}
        error={error}
        onRefetch={refetch}
      />

      {openCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              if (!creating) {
                setOpenCreate(false);
                router.replace('/loans');
              }
            }}
          />
          <div className="relative z-10 w-full max-w-3xl rounded-xl border bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">{t('addNew')}</h2>
              <button
                onClick={() => {
                  if (!creating) {
                    setOpenCreate(false);
                    router.replace('/loans');
                  }
                }}
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted"
                disabled={creating}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <LoanForm
              onSubmit={handleCreateLoan}
              onCancel={() => {
                setOpenCreate(false);
                router.replace('/loans');
              }}
              isLoading={creating}
            />
          </div>
        </div>
      )}
    </div>
  );
}