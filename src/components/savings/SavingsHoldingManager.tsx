'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Pencil, Plus, RefreshCw, Trash2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { SavingsHoldingModal } from './SavingsHoldingModal';
import { DEFAULT_CURRENCY } from '@/lib/constants';

interface Holding {
  id: string;
  accountId: string;
  ticker: string;
  name: string | null;
  quantity: string;
  avgPrice: string | null;
  currency: string;
  currentPrice?: number;
  totalValue?: number;
}

interface SavingsHoldingManagerProps {
  accountId: string;
  holdings: Holding[];
  onRefresh: () => Promise<void>;
  onChanged: () => Promise<void>;
}

export function SavingsHoldingManager({
  accountId,
  holdings,
  onRefresh,
  onChanged,
}: SavingsHoldingManagerProps) {
  const t = useTranslations('savings');
  const tc = useTranslations('common');
  const locale = useLocale();
  const fmt = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: DEFAULT_CURRENCY }).format(n);

  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHolding, setEditingHolding] = useState<Holding | null>(null);
  const [saving, setSaving] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
      toast.success(tc('success'));
    } catch (err) {
      toast.error(tc('error'), { description: err instanceof Error ? err.message : tc('unknown') });
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmit = async (data: { ticker: string; name: string; quantity: number; buyPrice: number }) => {
    setSaving(true);
    try {
      if (editingHolding) {
        const res = await fetch(`/api/savings/${accountId}/holdings/${editingHolding.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: data.name || undefined, quantity: data.quantity, buyPrice: data.buyPrice || undefined }),
        });
        if (!res.ok) throw new Error('Failed to update');
      } else {
        const res = await fetch(`/api/savings/${accountId}/holdings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticker: data.ticker, name: data.name || undefined, quantity: data.quantity, buyPrice: data.buyPrice || undefined }),
        });
        if (!res.ok) throw new Error('Failed to add');
      }
      toast.success(tc('success'));
      setModalOpen(false);
      setEditingHolding(null);
      await onChanged();
    } catch (err) {
      toast.error(tc('error'), { description: err instanceof Error ? err.message : tc('unknown') });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (holdingId: string) => {
    if (!confirm(tc('confirm') + '?')) return;
    try {
      const res = await fetch(`/api/savings/${accountId}/holdings/${holdingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await onChanged();
    } catch (err) {
      toast.error(tc('error'), { description: err instanceof Error ? err.message : tc('unknown') });
    }
  };

  const summary = useMemo(() => {
    let totalOriginal = 0, totalCurrent = 0;
    for (const h of holdings) {
      const qty = parseFloat(h.quantity);
      const buyPrice = h.avgPrice ? parseFloat(h.avgPrice) : 0;
      const curPrice = h.currentPrice ?? 0;
      totalOriginal += qty * buyPrice;
      totalCurrent += qty * curPrice;
    }
    return { totalOriginal, totalCurrent, gain: totalCurrent - totalOriginal };
  }, [holdings]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-semibold text-foreground">{t('holdings')}</h3>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleRefresh} disabled={refreshing} className="flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </button>
          <button onClick={() => { setEditingHolding(null); setModalOpen(true); }} className="flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            <Plus className="h-4 w-4" />
            {t('addInstrument')}
          </button>
        </div>
      </div>

      {/* Holdings table */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs font-medium uppercase text-muted-foreground">
              <th className="px-4 py-3">{t('ticker')}</th>
              <th className="px-4 py-3">{t('holdingName')}</th>
              <th className="px-4 py-3 text-right">{t('quantity')}</th>
              <th className="px-4 py-3 text-right">{t('buyPrice')}</th>
              <th className="px-4 py-3 text-right">{t('currentPrice')}</th>
              <th className="px-4 py-3 text-right">{t('totalValue')}</th>
              <th className="w-20 px-4 py-3 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {holdings.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">{t('noHoldings')}</td></tr>
            )}
            {holdings.map((h) => {
              const qty = parseFloat(h.quantity);
              const buyPrice = h.avgPrice ? parseFloat(h.avgPrice) : 0;
              const origValue = qty * buyPrice;
              return (
                <tr key={h.id} className="border-b last:border-0 transition-colors hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-foreground">{h.ticker}</td>
                  <td className="px-4 py-3 text-muted-foreground">{h.name || '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-foreground">{qty.toFixed(4)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{buyPrice > 0 ? fmt(buyPrice) : '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-foreground">{h.currentPrice != null ? fmt(h.currentPrice) : '—'}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-foreground">{h.totalValue != null ? fmt(h.totalValue) : '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setEditingHolding(h); setModalOpen(true); }} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" title={tc('edit')}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(h.id)} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive" title={tc('delete')}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {holdings.length > 0 && (
            <tfoot>
              <tr className="border-t bg-muted/30 font-semibold text-foreground">
                <td colSpan={5} className="px-4 py-3 text-right">{t('totalMarketValue')}</td>
                <td className="px-4 py-3 text-right tabular-nums">{fmt(summary.totalCurrent)}</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <SavingsHoldingModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingHolding(null); }}
        onSubmit={handleSubmit}
        isSubmitting={saving}
        initialData={editingHolding}
      />
    </div>
  );
}