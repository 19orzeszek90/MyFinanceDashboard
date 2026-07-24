'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { SavingsHoldingManager } from '@/components/savings/SavingsHoldingManager';
import { SavingsAccountForm } from '@/components/savings/SavingsAccountForm';
import { DEFAULT_CURRENCY } from '@/lib/constants';
import type { SavingsAccount } from '@/types/savings';
import type { CreateSavingsAccountInput } from '@/lib/validation';

interface HoldingSummary {
  id: string;
  quantity: string;
  avgPrice: string | null;
  currentPrice?: number;
}

export function ClientSavingsDetailPage() {
  const t = useTranslations('savings');
  const tc = useTranslations('common');
  const { id } = useParams<{ id: string }>();

  const [account, setAccount] = useState<SavingsAccount | null>(null);
  const [holdings, setHoldings] = useState<HoldingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAccount = useCallback(async () => {
    const accRes = await fetch(`/api/savings/${id}`);
    const accJson = await accRes.json();
    setAccount(accJson.data);
  }, [id]);

  const fetchHoldings = useCallback(async () => {
    const hldRes = await fetch(`/api/savings/${id}/holdings`);
    const hldJson = await hldRes.json();
    setHoldings(hldJson.data || []);
  }, [id]);

  useEffect(() => {
    async function load() {
      try {
        const [accJson, hldJson] = await Promise.all([
          (await fetch(`/api/savings/${id}`)).json(),
          (await fetch(`/api/savings/${id}/holdings`)).json(),
        ]);
        setAccount(accJson.data);
        setHoldings(hldJson.data || []);
      } catch {
        toast.error(tc('error'));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleHoldingsRefresh = useCallback(async () => {
    const res = await fetch(`/api/savings/${id}/holdings/refresh`, { method: 'POST' });
    if (res.ok) {
      const json = await res.json();
      setHoldings(json.data?.holdings || []);
      await fetchAccount();
    }
  }, [id, fetchAccount]);

  const holdingSummary = useMemo(() => {
    let totalOriginal = 0, totalCurrent = 0;
    for (const h of holdings) {
      const qty = parseFloat(h.quantity);
      totalOriginal += qty * (h.avgPrice ? parseFloat(h.avgPrice) : 0);
      totalCurrent += qty * (h.currentPrice ?? 0);
    }
    return { totalOriginal, totalCurrent, hasHoldings: holdings.length > 0 };
  }, [holdings]);

  // Display values: use holdings calculation when available, else manual account fields
  const manualCurrent = parseFloat(account?.currentValue || '0');
  const manualOriginal = parseFloat(account?.originalValue || '0');
  const displayCurrent = holdingSummary.hasHoldings ? holdingSummary.totalCurrent : manualCurrent;
  const displayOriginal = holdingSummary.hasHoldings ? holdingSummary.totalOriginal : manualOriginal;

  const handleEdit = async (data: CreateSavingsAccountInput) => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/savings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(tc('success'));
      setEditOpen(false);
      await fetchAccount();
    } catch (err) {
      toast.error(tc('error'), { description: err instanceof Error ? err.message : tc('unknown') });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="h-32 animate-pulse rounded-xl bg-muted" />;
  }

  if (!account) {
    return <p className="text-sm text-muted-foreground">{tc('noData')}</p>;
  }

  const currency = account.currency || DEFAULT_CURRENCY;
  const locale = 'pl';
  const fmt = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n);
  const gain = displayCurrent - displayOriginal;

  return (
    <div>
      <PageHeader
        title={account.name}
        description={account.institution || account.accountType}
        showBack
        backHref="/savings"
        actions={[{ label: tc('edit'), onClick: () => setEditOpen(true) }]}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">
            {t('currentValue')}{holdingSummary.hasHoldings ? ` (${t('fromHoldings')})` : ''}
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{fmt(displayCurrent)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">
            {t('originalValue')}{holdingSummary.hasHoldings ? ` (${t('fromHoldings')})` : ''}
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">{fmt(displayOriginal)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t('totalGain')}</p>
          <p className={`mt-1 text-2xl font-semibold ${gain >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {fmt(gain)}
            {displayOriginal > 0 && (
              <span className="ml-1 text-xs">({(gain / displayOriginal * 100).toFixed(2)}%)</span>
            )}
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4 sm:p-6">
        <SavingsHoldingManager
          accountId={account.id}
          holdings={holdings}
          onRefresh={handleHoldingsRefresh}
          onChanged={fetchHoldings}
        />
      </div>

      <SavingsAccountForm
        open={editOpen}
        initialData={account}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEdit}
        isSubmitting={isSaving}
      />
    </div>
  );
}