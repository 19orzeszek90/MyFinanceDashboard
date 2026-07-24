'use client';

import { useCallback, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useSavingsAccounts } from '@/hooks/useSavingsAccounts';
import { PageHeader } from '@/components/shared/PageHeader';
import { SavingsAccountList } from '@/components/savings/SavingsAccountList';
import { SavingsAccountForm } from '@/components/savings/SavingsAccountForm';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import type { SavingsAccount } from '@/types/savings';
import type { CreateSavingsAccountInput } from '@/lib/validation';
import { DEFAULT_CURRENCY } from '@/lib/constants';

export function ClientSavingsPage() {
  const t = useTranslations('savings');
  const tc = useTranslations('common');
  const { accounts, total, loading, createAccount, updateAccount, deleteAccount } = useSavingsAccounts({ limit: 100 });

  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SavingsAccount | null>(null);
  const [accountToDelete, setAccountToDelete] = useState<SavingsAccount | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const totalValue = accounts.reduce((sum, a) => sum + parseFloat(a.currentValue), 0);
  const totalOriginal = accounts.reduce((sum, a) => sum + parseFloat(a.originalValue), 0);

  const handleSubmit = useCallback(async (data: CreateSavingsAccountInput) => {
    setIsSaving(true);
    try {
      if (editingAccount) {
        await updateAccount(editingAccount.id, data);
        toast.success(tc('success'));
        setFormOpen(false);
        setEditingAccount(null);
      } else {
        await createAccount(data);
        toast.success(tc('success'));
        setFormOpen(false);
      }
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setIsSaving(false);
    }
  }, [createAccount, editingAccount, tc, updateAccount]);

  const handleDelete = useCallback(async () => {
    if (!accountToDelete) return;
    setIsDeleting(true);
    try {
      await deleteAccount(accountToDelete.id);
      toast.success(tc('success'));
      setAccountToDelete(null);
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setIsDeleting(false);
    }
  }, [deleteAccount, accountToDelete, tc]);

  return (
    <div>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={[
          { label: t('addAccount'), icon: Plus, onClick: () => { setEditingAccount(null); setFormOpen(true); } },
        ]}
      />

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">{t('totalValue')}</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {totalValue.toLocaleString('pl-PL', { style: 'currency', currency: DEFAULT_CURRENCY })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t('accountsCount', { count: accounts.length })}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">{t('totalOriginal')}</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {totalOriginal.toLocaleString('pl-PL', { style: 'currency', currency: DEFAULT_CURRENCY })}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium text-muted-foreground">{t('totalGain')}</p>
          <p className={`mt-1 text-2xl font-semibold ${totalValue >= totalOriginal ? 'text-green-500' : 'text-red-500'}`}>
            {(totalValue - totalOriginal).toLocaleString('pl-PL', { style: 'currency', currency: DEFAULT_CURRENCY })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {totalOriginal > 0 ? `${((totalValue - totalOriginal) / totalOriginal * 100).toFixed(2)}%` : '-'}
          </p>
        </div>
      </div>

      <SavingsAccountList
        accounts={accounts}
        loading={loading}
        onEdit={(account) => { setEditingAccount(account); setFormOpen(true); }}
        onDelete={setAccountToDelete}
      />

      <SavingsAccountForm
        open={formOpen}
        initialData={editingAccount}
        onClose={() => { setFormOpen(false); setEditingAccount(null); }}
        onSubmit={handleSubmit}
        isSubmitting={isSaving}
      />

      <ConfirmDialog
        open={!!accountToDelete}
        onClose={() => setAccountToDelete(null)}
        onConfirm={handleDelete}
        title={t('deleteAccountTitle')}
        description={t('deleteAccountDescription')}
        confirmLabel={tc('delete')}
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}