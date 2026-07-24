'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { createSavingsAccountSchema, type CreateSavingsAccountInput } from '@/lib/validation';
import type { SavingsAccount } from '@/types/savings';

const ACCOUNT_TYPES = ['term_deposit', 'cash', 'retirement', 'investment', 'other'] as const;

interface SavingsAccountFormProps {
  open: boolean;
  initialData?: SavingsAccount | null;
  onClose: () => void;
  onSubmit: (data: CreateSavingsAccountInput) => Promise<void>;
  isSubmitting?: boolean;
}

const defaultState = {
  name: '',
  accountType: 'cash' as const,
  trackingMethod: 'manual' as const,
  institution: '',
  accountNumber: '',
  isPension: false,
  currency: 'PLN',
  currentValue: '',
  originalValue: '',
  interestRate: '',
  startDate: '',
  endDate: '',
  notes: '',
  status: 'active' as const,
};

export function SavingsAccountForm({ open, initialData, onClose, onSubmit, isSubmitting = false }: SavingsAccountFormProps) {
  const t = useTranslations('savings');
  const tc = useTranslations('common');

  const [formData, setFormData] = useState(defaultState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(1); // 1: Basic info, 2: Values or Instruments
  const [showInstitutionDropdown, setShowInstitutionDropdown] = useState(false);
  const [knownInstitutions, setKnownInstitutions] = useState<string[]>([]);
  const institutionContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    async function fetchKnownInstitutions() {
      try {
        const res = await fetch('/api/savings?limit=100');
        const data = await res.json();
        const accounts = (data.data || []) as SavingsAccount[];
        setKnownInstitutions(
          [...new Set(accounts.map((a) => a.institution).filter(Boolean))] as string[]
        );
      } catch {
        setKnownInstitutions([]);
      }
    }
    fetchKnownInstitutions();
  }, [open]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (institutionContainerRef.current && !institutionContainerRef.current.contains(event.target as Node)) {
        setShowInstitutionDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      // Initialize with existing data
      setFormData({
        name: initialData.name,
        accountType: initialData.accountType,
        institution: initialData.institution || '',
        accountNumber: initialData.accountNumber || '',
        isPension: initialData.isPension,
        currency: initialData.currency,
        currentValue: parseFloat(initialData.currentValue).toString(),
        originalValue: parseFloat(initialData.originalValue).toString(),
        interestRate: initialData.interestRate ? parseFloat(initialData.interestRate).toString() : '',
        startDate: initialData.startDate || '',
        endDate: initialData.endDate || '',
        notes: initialData.notes || '',
        status: initialData.status,
        // For existing accounts, assume instruments if they have holdings
        trackingMethod: initialData.holdingsCount && initialData.holdingsCount > 0 ? 'instruments' : 'manual',
      });
    } else {
      // For new accounts, default to manual
      setFormData(defaultState);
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

  const filteredInstitutions = useMemo(
    () => knownInstitutions.filter((inst) => inst.toLowerCase().includes(formData.institution.toLowerCase())),
    [formData.institution, knownInstitutions]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const payload: any = {
      name: formData.name,
      accountType: formData.accountType,
      trackingMethod: formData.trackingMethod,
      institution: formData.institution || undefined,
      accountNumber: formData.accountNumber || undefined,
      isPension: formData.isPension,
      currency: formData.currency,
      currentValue: formData.trackingMethod === 'manual' ? (parseFloat(formData.currentValue) || 0) : undefined,
      originalValue: formData.trackingMethod === 'manual' ? (parseFloat(formData.originalValue) || 0) : undefined,
      interestRate: formData.interestRate ? String(formData.interestRate) : undefined,
      startDate: formData.startDate || undefined,
      endDate: formData.endDate || undefined,
      notes: formData.notes || undefined,
      status: formData.status,
    };

    console.log('Submitting savings account:', payload); // Debug logging
    
    const parsed = createSavingsAccountSchema.safeParse(payload);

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

  const handleNext = () => {
    // Basic validation for step 1
    if (!formData.name.trim()) {
      setErrors({ name: tc('required', { field: t('name').toLowerCase() }) || t('name') + ' is required' });
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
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
                {initialData ? t('editAccount') : t('addAccount')}
              </h2>
              <button onClick={onClose} disabled={isSubmitting} className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Step 1: Basic Info */}
              {step === 1 && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-sm font-medium text-foreground">{t('name')} *</label>
                      <input value={formData.name} onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} className={inputClass('name')} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-foreground">{t('accountType')}</label>
                      <select value={formData.accountType} onChange={(e) => setFormData((prev) => ({ ...prev, accountType: e.target.value as any }))} className={inputClass('accountType')}>
                        {ACCOUNT_TYPES.map((type) => (
                          <option key={type} value={type}>{t(`typeLabels.${type}`)}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5" ref={institutionContainerRef}>
                      <label className="text-sm font-medium text-foreground">{t('institution')}</label>
                      <div className="relative">
                        <input
                          value={formData.institution}
                          onFocus={() => setShowInstitutionDropdown(true)}
                          onBlur={() => setTimeout(() => setShowInstitutionDropdown(false), 200)}
                          onChange={(e) => {
                            setFormData((prev) => ({ ...prev, institution: e.target.value }));
                            setShowInstitutionDropdown(true);
                          }}
                          className={inputClass('institution')}
                        />
                        {showInstitutionDropdown && filteredInstitutions.length > 0 && (
                          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-input bg-card shadow-lg">
                            {filteredInstitutions.map((inst) => (
                              <div
                                key={inst}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setFormData((prev) => ({ ...prev, institution: inst }));
                                  setShowInstitutionDropdown(false);
                                }}
                                className="cursor-pointer px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                              >
                                {inst}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <label className="flex items-center gap-3 pt-7 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={formData.isPension}
                        onChange={(e) => setFormData((prev) => ({ ...prev, isPension: e.target.checked }))}
                        className="h-4 w-4 rounded border-input"
                      />
                      {t('isPension')}
                    </label>
                    <div className="space-y-1.5 sm:col-span-2 mt-6">
                      <label className="text-sm font-medium text-foreground">{t('trackingMethod')} *</label>
                      <p className="text-xs text-muted-foreground mb-2">{t('trackingMethodDesc')}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center gap-3 rounded-lg border border-input bg-card p-3 transition-colors hover:bg-accent/5 cursor-pointer">
                          <input
                            type="radio"
                            name="trackingMethod"
                            checked={formData.trackingMethod === 'manual'}
                            onChange={() => setFormData((prev) => ({ ...prev, trackingMethod: 'manual' }))}
                            className="h-4 w-4"
                          />
                          <div>
                            <div className="font-medium">{t('trackingManual')}</div>
                            <div className="text-xs text-muted-foreground">{t('manualDesc')}</div>
                          </div>
                        </label>
                        <div className="flex items-center gap-3 rounded-lg border border-input bg-muted/50 p-3 cursor-not-allowed opacity-60">
                          <input
                            type="radio"
                            name="trackingMethod"
                            disabled
                            className="h-4 w-4"
                          />
                          <div>
                            <div className="font-medium text-muted-foreground">{t('trackingInstruments')}</div>
                            <div className="text-xs text-muted-foreground">{t('instrumentsDesc')}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50">
                      {tc('cancel')}
                    </button>
                    <button type="button" onClick={handleNext} disabled={isSubmitting} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
                      {t('next')} →
                    </button>
                  </div>
                </>
              )}

              {/* Step 2: Values or Instructions */}
              {step === 2 && (
                <>
                  {formData.trackingMethod === 'manual' && (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('originalValue')} *</label>
                          <input type="number" step="0.01" min="0" value={formData.originalValue} onChange={(e) => setFormData((prev) => ({ ...prev, originalValue: e.target.value }))} className={inputClass('originalValue')} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('currentValue')} *</label>
                          <input type="number" step="0.01" min="0" value={formData.currentValue} onChange={(e) => setFormData((prev) => ({ ...prev, currentValue: e.target.value }))} className={inputClass('currentValue')} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('accountNumber')}</label>
                          <input value={formData.accountNumber} onChange={(e) => setFormData((prev) => ({ ...prev, accountNumber: e.target.value }))} className={inputClass('accountNumber')} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('currency')}</label>
                          <select value={formData.currency} onChange={(e) => setFormData((prev) => ({ ...prev, currency: e.target.value }))} className={inputClass('currency')}>
                            <option value="PLN">PLN</option>
                            <option value="EUR">EUR</option>
                            <option value="USD">USD</option>
                            <option value="GBP">GBP</option>
                            <option value="CHF">CHF</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('interestRate')}</label>
                          <input type="number" step="0.01" min="0" max="100" value={formData.interestRate} onChange={(e) => setFormData((prev) => ({ ...prev, interestRate: e.target.value }))} className={inputClass('interestRate')} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('startDate')}</label>
                          <input type="date" value={formData.startDate} onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))} className={inputClass('startDate')} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-foreground">{t('endDate')}</label>
                          <input type="date" value={formData.endDate} onChange={(e) => setFormData((prev) => ({ ...prev, endDate: e.target.value }))} className={inputClass('endDate')} />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-sm font-medium text-foreground">{tc('status')}</label>
                          <select value={formData.status} onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as any }))} className={inputClass('status')}>
                            <option value="active">{t('statusLabels.active')}</option>
                            <option value="closed">{t('statusLabels.closed')}</option>
                            <option value="archived">{t('statusLabels.archived')}</option>
                          </select>
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-sm font-medium text-foreground">{tc('notes')}</label>
                          <textarea value={formData.notes} onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))} className={cn(inputClass('notes'), 'h-24 resize-none pt-2')} />
                        </div>
                      </div>
                    </>
                  )}

                  {formData.trackingMethod === 'instruments' && (
                    <div className="rounded-lg border border-dashed bg-muted p-8 text-center">
                      <p className="text-lg font-medium text-foreground">{t('trackingInstruments')}</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {t('instrumentsInfoLine1')}
                      </p>
                      <p className="mt-4 text-sm text-muted-foreground">
                        {t('instrumentsInfoLine2')}
                      </p>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50">
                      {tc('cancel')}
                    </button>
                    <button type="button" onClick={handleBack} disabled={isSubmitting} className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50">
                      ← {t('back')}
                    </button>
                    <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">
                      {isSubmitting ? tc('loading') : tc('save')}
                    </button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}