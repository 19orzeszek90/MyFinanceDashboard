'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { ObligationDocumentsPanel } from '@/components/shared/ObligationDocumentsPanel';
import { createRecurringExpenseSchema, type CreateRecurringExpenseInput } from '@/lib/validation';
import type { RecurringExpense } from '@/types/recurring-expense';

interface RecurringExpenseFormProps {
  open: boolean;
  initialData?: RecurringExpense | null;
  onClose: () => void;
  onSubmit: (data: CreateRecurringExpenseInput) => Promise<void>;
  isSubmitting?: boolean;
}

const defaultState = {
  name: '',
  vendor: '',
  accountNumber: '',
  amount: '',
  currency: 'PLN',
  dueDay: '1',
  startDate: '',
  endDate: '',
  isIndefinite: true,
  category: '',
  budgetBucket: 'needs',
  notes: '',
  status: 'active',
  isAutopay: false,
};

export function RecurringExpenseForm({ open, initialData, onClose, onSubmit, isSubmitting = false }: RecurringExpenseFormProps) {
  const t = useTranslations('obligations');
  const tc = useTranslations('common');

  const [formData, setFormData] = useState(defaultState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showVendorDropdown, setShowVendorDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [knownVendors, setKnownVendors] = useState<string[]>([]);
  const [knownCategories, setKnownCategories] = useState<string[]>([]);
  const vendorContainerRef = useRef<HTMLDivElement>(null);
  const categoryContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    async function fetchKnownValues() {
      try {
        const res = await fetch('/api/recurring-expenses?limit=100');
        const data = await res.json();
        const expenses = (data.data || []) as RecurringExpense[];

        setKnownVendors(
          [...new Set(expenses.map((expense) => expense.vendor).filter(Boolean))] as string[]
        );
        setKnownCategories(
          [...new Set(expenses.map((expense) => expense.category).filter(Boolean))] as string[]
        );
      } catch {
        setKnownVendors([]);
        setKnownCategories([]);
      }
    }

    fetchKnownValues();
  }, [open]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (vendorContainerRef.current && !vendorContainerRef.current.contains(event.target as Node)) {
        setShowVendorDropdown(false);
      }
      if (categoryContainerRef.current && !categoryContainerRef.current.contains(event.target as Node)) {
        setShowCategoryDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      setFormData({
        name: initialData.name,
        vendor: initialData.vendor || '',
        accountNumber: initialData.accountNumber || '',
        amount: parseFloat(initialData.amount).toString(),
        currency: initialData.currency,
        dueDay: String(initialData.dueDay),
        startDate: initialData.startDate,
        endDate: initialData.endDate || '',
        isIndefinite: !initialData.endDate,
        category: initialData.category || '',
        budgetBucket: initialData.budgetBucket,
        notes: initialData.notes || '',
        status: initialData.status,
        isAutopay: initialData.isAutopay,
      });
    } else {
      setFormData({
        ...defaultState,
        startDate: new Date().toISOString().split('T')[0],
      });
    }
    setErrors({});
  }, [open, initialData]);

  const inputClass = (field: string) =>
    cn(
      'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground transition-colors',
      'focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring',
      'disabled:cursor-not-allowed disabled:opacity-60',
      errors[field] ? 'border-destructive' : 'border-input'
    );

  const filteredVendors = useMemo(
    () => knownVendors.filter((vendor) => vendor.toLowerCase().includes(formData.vendor.toLowerCase())),
    [formData.vendor, knownVendors]
  );

  const filteredCategories = useMemo(
    () => knownCategories.filter((category) => category.toLowerCase().includes(formData.category.toLowerCase())),
    [formData.category, knownCategories]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = createRecurringExpenseSchema.safeParse({
      name: formData.name,
      vendor: formData.vendor || undefined,
      accountNumber: formData.accountNumber || undefined,
      amount: parseFloat(formData.amount),
      currency: formData.currency,
      dueDay: parseInt(formData.dueDay, 10),
      startDate: formData.startDate,
      endDate: formData.isIndefinite ? undefined : formData.endDate || undefined,
      category: formData.category || undefined,
      budgetBucket: formData.budgetBucket as CreateRecurringExpenseInput['budgetBucket'],
      notes: formData.notes || undefined,
      status: formData.status as CreateRecurringExpenseInput['status'],
      isAutopay: formData.isAutopay,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast.error(tc('error'), { description: Object.values(fieldErrors)[0] });
      return;
    }

    await onSubmit(parsed.data);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={!isSubmitting ? onClose : undefined}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 w-full max-w-2xl rounded-lg border bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                {initialData ? t('editExpense') : t('addExpense')}
              </h2>
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('name')}</label>
                  <input value={formData.name} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} className={inputClass('name')} />
                </div>
                <div className="space-y-1.5" ref={vendorContainerRef}>
                  <label className="text-sm font-medium text-foreground">{t('vendor')}</label>
                  <div className="relative">
                    <input
                      value={formData.vendor}
                      onFocus={() => setShowVendorDropdown(true)}
                      onBlur={() => setTimeout(() => setShowVendorDropdown(false), 200)}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, vendor: e.target.value }));
                        setShowVendorDropdown(true);
                      }}
                      className={inputClass('vendor')}
                    />
                    {showVendorDropdown && filteredVendors.length > 0 && (
                      <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-input bg-card shadow-lg">
                        {filteredVendors.map((vendor) => (
                          <div
                            key={vendor}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setFormData((prev) => ({ ...prev, vendor }));
                              setShowVendorDropdown(false);
                            }}
                            className="cursor-pointer px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                          >
                            {vendor}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('amount')}</label>
                  <input type="number" step="0.01" min="0" value={formData.amount} onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))} className={inputClass('amount')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('dueDay')}</label>
                  <input type="number" min="1" max="31" value={formData.dueDay} onChange={(e) => setFormData((prev) => ({ ...prev, dueDay: e.target.value }))} className={inputClass('dueDay')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('startDate')}</label>
                  <input type="date" value={formData.startDate} onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))} className={inputClass('startDate')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('endDate')}</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    disabled={formData.isIndefinite}
                    onChange={(e) => setFormData((prev) => ({ ...prev, endDate: e.target.value }))}
                    className={inputClass('endDate')}
                  />
                  <label className="flex items-center gap-3 pt-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={formData.isIndefinite}
                      onChange={(e) => setFormData((prev) => ({
                        ...prev,
                        isIndefinite: e.target.checked,
                        endDate: e.target.checked ? '' : prev.endDate,
                      }))}
                      className="h-4 w-4 rounded border-input"
                    />
                    {t('indefinite')}
                  </label>
                </div>
                <div className="space-y-1.5" ref={categoryContainerRef}>
                  <label className="text-sm font-medium text-foreground">{t('category')}</label>
                  <div className="relative">
                    <input
                      value={formData.category}
                      onFocus={() => setShowCategoryDropdown(true)}
                      onBlur={() => setTimeout(() => setShowCategoryDropdown(false), 200)}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, category: e.target.value }));
                        setShowCategoryDropdown(true);
                      }}
                      className={inputClass('category')}
                    />
                    {showCategoryDropdown && filteredCategories.length > 0 && (
                      <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-input bg-card shadow-lg">
                        {filteredCategories.map((category) => (
                          <div
                            key={category}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setFormData((prev) => ({ ...prev, category }));
                              setShowCategoryDropdown(false);
                            }}
                            className="cursor-pointer px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                          >
                            {category}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('budgetBucket')}</label>
                  <select
                    value={formData.budgetBucket}
                    onChange={(e) => setFormData((prev) => ({ ...prev, budgetBucket: e.target.value }))}
                    className={inputClass('budgetBucket')}
                  >
                    <option value="needs">{t('budgetBucketLabels.needs')}</option>
                    <option value="wants">{t('budgetBucketLabels.wants')}</option>
                    <option value="savings">{t('budgetBucketLabels.savings')}</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{t('accountNumber')}</label>
                  <input value={formData.accountNumber} onChange={(e) => setFormData((prev) => ({ ...prev, accountNumber: e.target.value }))} className={inputClass('accountNumber')} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">{tc('status')}</label>
                  <select value={formData.status} onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))} className={inputClass('status')}>
                    <option value="active">{t('statusLabels.active')}</option>
                    <option value="paused">{t('statusLabels.paused')}</option>
                    <option value="archived">{t('statusLabels.archived')}</option>
                  </select>
                </div>
                <label className="flex items-center gap-3 pt-7 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.isAutopay}
                    onChange={(e) => setFormData((prev) => ({ ...prev, isAutopay: e.target.checked }))}
                    className="h-4 w-4 rounded border-input"
                  />
                  {t('isAutopay')}
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{tc('notes')}</label>
                <textarea value={formData.notes} onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))} className={cn(inputClass('notes'), 'h-24 resize-none pt-2')} />
              </div>

              {initialData && (
                <ObligationDocumentsPanel
                  ownerType="recurring_expense"
                  ownerId={initialData.id}
                  title={t('documents')}
                />
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50">
                  {tc('cancel')}
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
                  {isSubmitting ? tc('loading') : tc('save')}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}