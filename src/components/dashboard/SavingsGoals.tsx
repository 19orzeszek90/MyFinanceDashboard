'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Plus, Target, Trash2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { DEFAULT_CURRENCY } from '@/lib/constants';
import type { SavingsGoalWithProgress } from '@/services/savings-goals-service';

export function SavingsGoals() {
  const t = useTranslations('savingsGoals');
  const tc = useTranslations('common');
  const locale = useLocale();

  const [goals, setGoals] = useState<SavingsGoalWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SavingsGoalWithProgress | null>(null);
  const [deleting, setDeleting] = useState<SavingsGoalWithProgress | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', targetAmount: '', deadline: '', includePension: false });

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch('/api/savings-goals');
      if (!res.ok) throw new Error('Failed to fetch goals');
      const json = await res.json();
      setGoals(json.data || []);
    } catch {
      toast.error(tc('error'));
    } finally {
      setLoading(false);
    }
  }, [tc]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', targetAmount: '', deadline: '', includePension: false });
    setModalOpen(true);
  };

  const openEdit = (goal: SavingsGoalWithProgress) => {
    setEditing(goal);
    setForm({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      deadline: goal.deadline || '',
      includePension: goal.includePension,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        targetAmount: parseFloat(form.targetAmount) || 0,
        deadline: form.deadline || null,
        includePension: form.includePension,
      };
      const method = editing ? 'PUT' : 'POST';
      const body = editing ? { id: editing.id, ...payload } : payload;
      const res = await fetch('/api/savings-goals', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Save failed');
      toast.success(tc('success'));
      setModalOpen(false);
      await fetchGoals();
    } catch {
      toast.error(tc('error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/savings-goals?id=${deleting.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      toast.success(t('deleted'));
      setDeleting(null);
      await fetchGoals();
    } catch {
      toast.error(tc('error'));
    }
  };

  if (loading) {
    return <div className="h-40 animate-pulse rounded-lg bg-muted" />;
  }

  return (
    <div className="space-y-4">
      {goals.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <div className="space-y-3">
          {goals.map((goal) => (
            <div key={goal.id} className="rounded-lg border border-border p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Target className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate text-sm font-medium text-foreground">{goal.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => openEdit(goal)}
                    className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={tc('edit')}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleting(goal)}
                    className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label={tc('delete')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                <CurrencyDisplay amount={goal.currentAmount} currency={DEFAULT_CURRENCY} locale={locale} className="text-foreground" />
                <span className="text-muted-foreground">
                  / <CurrencyDisplay amount={goal.targetAmount} currency={DEFAULT_CURRENCY} locale={locale} showSymbol={false} />
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${goal.progress}%` }}
                />
              </div>

              <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{goal.progress}%</span>
                {goal.deadline && <span>{new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(goal.deadline + 'T00:00:00'))}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={openAdd}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Plus className="h-4 w-4" />
        {t('addGoal')}
      </button>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => !saving && setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-lg border bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              {editing ? t('editGoal') : t('addGoal')}
            </h2>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('name')}</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('targetAmount')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.targetAmount}
                  onChange={(e) => setForm((p) => ({ ...p, targetAmount: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('deadline')}</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                />
              </div>
              <label className="flex items-center gap-3 pt-1 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={form.includePension}
                  onChange={(e) => setForm((p) => ({ ...p, includePension: e.target.checked }))}
                  className="h-4 w-4 rounded border-input"
                />
                {t('includePension')}
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
              >
                {tc('cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {saving ? tc('loading') : tc('save')}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title={t('deleteTitle')}
        description={t('deleteDesc', { name: deleting?.name ?? '' })}
        variant="destructive"
      />
    </div>
  );
}
