'use client';

import { useRouter } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { Banknote, PiggyBank, TrendingUp, Wallet, Building2, MoreHorizontal, Trash2 } from 'lucide-react';
import type { SavingsAccount } from '@/types/savings';

const typeIcons: Record<string, React.ElementType> = {
  term_deposit: Banknote,
  cash: Wallet,
  retirement: Building2,
  investment: TrendingUp,
  other: PiggyBank,
};

const typeColors: Record<string, string> = {
  term_deposit: 'text-blue-500 bg-blue-500/10',
  cash: 'text-green-500 bg-green-500/10',
  retirement: 'text-purple-500 bg-purple-500/10',
  investment: 'text-orange-500 bg-orange-500/10',
  other: 'text-gray-500 bg-gray-500/10',
};

interface SavingsAccountListProps {
  accounts: SavingsAccount[];
  loading: boolean;
  onEdit: (account: SavingsAccount) => void;
  onDelete: (account: SavingsAccount) => void;
}

function SavingsAccountCard({
  account,
  onEdit,
  onDelete,
}: {
  account: SavingsAccount;
  onEdit: (account: SavingsAccount) => void;
  onDelete: (account: SavingsAccount) => void;
}) {
  const router = useRouter();
  const t = useTranslations('savings');
  const tc = useTranslations('common');

  const Icon = typeIcons[account.accountType] || PiggyBank;
  const colorClass = typeColors[account.accountType] || typeColors.other;
  const current = parseFloat(account.currentValue);
  const original = parseFloat(account.originalValue);
  const gain = current - original;
  const gainPercent = original > 0 ? ((gain / original) * 100).toFixed(2) : '0';

  return (
    <div
      onClick={() => router.push(`/savings/${account.id}`)}
      className="block cursor-pointer rounded-xl border bg-card p-4 transition-colors hover:bg-accent/5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colorClass}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-foreground">{account.name}</h3>
              {account.institution && (
                <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {account.institution}
                </span>
              )}
              {account.isPension && (
                <span className="shrink-0 rounded-md bg-purple-500/10 px-a-2 py-0.5 text-xs text-purple-600">
                  {t('isPension')}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t(`typeLabels.${account.accountType}`)}
            </p>
            <p className="mt-1 text-lg font-semibold text-foreground">
              {current.toLocaleString('pl-PL', { style: 'currency', currency: account.currency })}
            </p>
            {original > 0 && Math.abs(gain) > 0.01 && (
              <p className={`text-xs ${gain >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {gain >= 0 ? '+' : ''}{gain.toFixed(2)} ({gainPercent}%)
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(account);
            }}
            className="rounded-lg p-2 text-destructive transition-colors hover:bg-destructive/10 hover:text-destructive"
            title={tc('delete')}
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(account);
            }}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title={tc('edit')}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {account.interestRate && parseFloat(account.interestRate) > 0 && (
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {parseFloat(account.interestRate).toFixed(2)}% {t('interestRate')}
          </span>
        )}
        <span className={`rounded-md px-2 py-0.5 text-xs ${
          account.status === 'active' ? 'bg-green-500/10 text-green-600' : 'bg-muted text-muted-foreground'
        }`}>
          {t(`statusLabels.${account.status}`)}
        </span>
      </div>
    </div>
  );
}

export function SavingsAccountList({ accounts, loading, onEdit, onDelete }: SavingsAccountListProps) {
  const t = useTranslations('savings');

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl border bg-card p-4" />
        ))}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card py-16 text-muted-foreground">
        <PiggyBank className="h-12 w-12 opacity-30" />
        <p className="text-sm">{t('noAccounts')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {accounts.map((account) => (
        <SavingsAccountCard
          key={account.id}
          account={account}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}