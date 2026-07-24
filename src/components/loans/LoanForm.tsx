'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Calculator } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { cn, formatCurrency } from '@/lib/utils';
import { LOAN_CATEGORIES, DEFAULT_CURRENCY } from '@/lib/constants';
import { createLoanSchema, type CreateLoanInput } from '@/lib/validation';
import type { Loan, LoanFormData } from '@/types/loan';

interface LoanFormProps {
  initialData?: Loan;
  onSubmit: (data: CreateLoanInput, paidInstallments?: number[]) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  readOnly?: boolean;
}

export function LoanForm({ initialData, onSubmit, onCancel, isLoading = false, readOnly = false }: LoanFormProps) {
  const t = useTranslations('loans');
  const tc = useTranslations('common');
  const tcat = useTranslations('categories');
  const locale = useLocale();

  const [formData, setFormData] = useState<LoanFormData>({
    name: initialData?.name || '',
    bank: initialData?.bank || '',
    accountNumber: initialData?.accountNumber || '',
    principalAmount: initialData ? parseFloat(initialData.principalAmount || '0') : 0,
    totalAmount: initialData ? parseFloat(initialData.totalAmount) : 0,
    monthlyPayment: initialData ? parseFloat(initialData.monthlyPayment) : 0,
    interestRate:
      initialData?.interestRate !== null && initialData?.interestRate !== undefined
        ? parseFloat(initialData.interestRate)
        : undefined,
    currency: initialData?.currency || DEFAULT_CURRENCY,
    startDate: initialData?.startDate || '',
    paymentDay: initialData?.paymentDay || new Date().getDate(),
    totalPayments: initialData?.totalPayments || 0,
    category: initialData?.category || '',
    description: initialData?.description || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSchedule, setShowSchedule] = useState(false);
  const [paidPreview, setPaidPreview] = useState<Set<number>>(new Set());
  const [showBankDropdown, setShowBankDropdown] = useState(false);
  const bankContainerRef = useRef<HTMLDivElement>(null);
  const [knownBanks, setKnownBanks] = useState<string[]>([]);

  const fetchKnownBanks = async () => {
    try {
      const res = await fetch('/api/loans?limit=100');
      const d = await res.json();
      const banks = [...new Set((d.data || []).map((l: any) => l.bank).filter(Boolean))] as string[];
      setKnownBanks(banks);
    } catch {}
  };

  // Fetch known banks for autocomplete
  useEffect(() => {
    fetchKnownBanks();
  }, []);

  // Close bank dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (bankContainerRef.current && !bankContainerRef.current.contains(event.target as Node)) {
        setShowBankDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-fill paymentDay from startDate
  useEffect(() => {
    if (formData.startDate && !initialData) {
      const day = new Date(formData.startDate + 'T00:00:00').getDate();
      setFormData(prev => ({ ...prev, paymentDay: day }));
    }
  }, [formData.startDate]);

  // Helpers to format and parse dates as dd/mm/yyyy while storing ISO yyyy-mm-dd
  const formatDateDisplay = (iso?: string) => {
    if (!iso) return '';
    // expect yyyy-mm-dd
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    try {
      const d = new Date(iso + 'T00:00:00');
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    } catch {
      return iso;
    }
  };

  const parseDateInput = (value: string) => {
    if (!value) return '';
    // dd/mm/yyyy -> yyyy-mm-dd
    const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    // allow yyyy-mm-dd passthrough
    const n = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (n) return value;
    // try Date parse fallback
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    }
    return '';
  };

  const isEdit = !!initialData;

  // Generate preview of payment schedule
  const schedulePreview = useMemo(() => {
    if (!formData.startDate || !formData.totalPayments || formData.totalPayments <= 0) return [];
    const start = new Date(formData.startDate + 'T00:00:00');
    const day = Math.min(formData.paymentDay, 28);
    const preview: { number: number; dueDate: string; amount: number }[] = [];
    for (let i = 0; i < Math.min(formData.totalPayments, 12); i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, day);
      const formatted = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
      preview.push({
        number: i + 1,
        dueDate: formatted,
        amount: formData.monthlyPayment,
      });
    }
    return preview;
  }, [formData.startDate, formData.totalPayments, formData.paymentDay, formData.monthlyPayment]);

  const handleChange = useCallback(
    (field: keyof LoanFormData, value: string | number | undefined) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      // Clear error on change
      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [errors]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const payload: CreateLoanInput = {
      name: formData.name,
      bank: formData.bank,
      principalAmount: formData.principalAmount,
      totalAmount: formData.totalAmount,
      monthlyPayment: formData.monthlyPayment,
      paymentDay: formData.paymentDay,
      totalPayments: formData.totalPayments,
      startDate: formData.startDate,
      currency: formData.currency || DEFAULT_CURRENCY,
      accountNumber: formData.accountNumber || undefined,
      interestRate: formData.interestRate ?? undefined,
      category: formData.category || undefined,
      description: formData.description || undefined,
    };

    const result = createLoanSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast.error(tc('error'), { description: Object.values(fieldErrors)[0] });
      return;
    }

    try {
      await onSubmit(result.data, Array.from(paidPreview));
      toast.success(isEdit ? tc('success') : tc('success'));
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    }
  };

  const inputClass = (field: string) =>
    cn(
      'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground transition-colors',
      'focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring',
      'placeholder:text-muted-foreground',
      'disabled:opacity-60 disabled:cursor-not-allowed',
      errors[field] ? 'border-destructive' : 'border-input'
    );

  const labelClass = 'text-sm font-medium text-foreground';

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Basic info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className={labelClass}>{t('loanName')} *</label>
          <input
            type="text"
            value={formData.name}
            disabled={readOnly} onChange={(e) => handleChange('name', e.target.value)}
            className={inputClass('name')}
            placeholder="e.g. Mortgage - PKO BP"
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>
        <div className="space-y-1.5" ref={bankContainerRef}>
          <label className={labelClass}>{t('bank')} *</label>
          <div className="relative">
            <input
              type="text"
              value={formData.bank}
              onFocus={() => formData.bank.length > 0 && setShowBankDropdown(true)}
              onBlur={() => setTimeout(() => setShowBankDropdown(false), 200)}
              onChange={(e) => {
                handleChange('bank', e.target.value);
                setShowBankDropdown(e.target.value.length > 0);
              }}
              disabled={readOnly}
              className={inputClass('bank')}
              placeholder="e.g. PKO BP"
              autoComplete="off"
            />
            {showBankDropdown && (
              <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-input bg-card shadow-lg">
                {knownBanks
                  .filter((b) => b.toLowerCase().includes(formData.bank.toLowerCase()))
                  .map((bank) => (
                    <div
                      key={bank}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleChange('bank', bank);
                        setShowBankDropdown(false);
                      }}
                      className="cursor-pointer px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      {bank}
                    </div>
                  ))}
              </div>
            )}
          </div>
          {errors.bank && <p className="text-xs text-destructive">{errors.bank}</p>}
        </div>
      </div>

      {/* Account number & category */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className={labelClass}>{t('accountNumber')}</label>
          <input
            type="text"
            value={formData.accountNumber}
            disabled={readOnly} onChange={(e) => handleChange('accountNumber', e.target.value)}
            className={inputClass('accountNumber')}
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>{t('category')}</label>
          <select
            value={formData.category}
            disabled={readOnly} onChange={(e) => handleChange('category', e.target.value)}
            className={inputClass('category')}
          >
            <option value="">{t('chooseCategory')}</option>
            {LOAN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {tcat(cat)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Financial fields */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className={labelClass}>{t('loanAmount')} *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.principalAmount || ''}
            disabled={readOnly}
            onChange={(e) => handleChange('principalAmount', e.target.value === '' ? 0 : parseFloat(e.target.value))}
            className={inputClass('principalAmount')}
          />
          {errors.principalAmount && <p className="text-xs text-destructive">{errors.principalAmount}</p>}
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>{t('totalAmount')} *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.totalAmount || ''}
            disabled={readOnly} onChange={(e) => handleChange('totalAmount', e.target.value === '' ? 0 : parseFloat(e.target.value))}
            className={inputClass('totalAmount')}
          />
          {errors.totalAmount && <p className="text-xs text-destructive">{errors.totalAmount}</p>}
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>{t('monthlyPayment')} *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.monthlyPayment || ''}
            disabled={readOnly} onChange={(e) => handleChange('monthlyPayment', e.target.value === '' ? 0 : parseFloat(e.target.value))}
            className={inputClass('monthlyPayment')}
          />
          {errors.monthlyPayment && <p className="text-xs text-destructive">{errors.monthlyPayment}</p>}
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>{t('interestRate')}</label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={formData.interestRate ?? ''}
              disabled={readOnly} onChange={(e) => handleChange('interestRate', e.target.value ? parseFloat(e.target.value) : undefined)}
              className={cn(inputClass('interestRate'), 'pr-8')}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              %
            </span>
          </div>
        </div>
      </div>

      {/* Dates */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className={labelClass}>{t('firstPayment')} *</label>
          <input
            type="text"
            value={formatDateDisplay(formData.startDate)}
            disabled={readOnly}
            onChange={(e) => handleChange('startDate', parseDateInput(e.target.value))}
            placeholder="dd/mm/yyyy"
            className={inputClass('startDate')}
          />
          {errors.startDate && <p className="text-xs text-destructive">{errors.startDate}</p>}
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>{t('paymentDay')} *</label>
          <input
            type="number"
            min="1"
            max="31"
            value={formData.paymentDay}
            disabled={readOnly} onChange={(e) => handleChange('paymentDay', e.target.value === '' ? 1 : Math.max(1, Math.min(31, parseInt(e.target.value))))}
            className={inputClass('paymentDay')}
          />
          {errors.paymentDay && <p className="text-xs text-destructive">{errors.paymentDay}</p>}
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>{t('totalPayments')} *</label>
          <input
            type="number"
            min="1"
            value={formData.totalPayments || ''}
            disabled={readOnly} onChange={(e) => handleChange('totalPayments', e.target.value === '' ? 0 : parseInt(e.target.value))}
            className={inputClass('totalPayments')}
          />
          {errors.totalPayments && <p className="text-xs text-destructive">{errors.totalPayments}</p>}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className={labelClass}>{t('description')}</label>
        <textarea
          value={formData.description}
          disabled={readOnly} onChange={(e) => handleChange('description', e.target.value)}
          className={cn(inputClass('description'), 'h-20 resize-none pt-2')}
        />
      </div>

      {/* Schedule preview */}
      {formData.startDate && formData.totalPayments > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowSchedule(!showSchedule)}
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            <Calculator className="h-4 w-4" />
            {showSchedule ? tc('close') : t('schedulePreview')}
          </button>

          {showSchedule && schedulePreview.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 overflow-hidden rounded-lg border"
            >
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground">#</th>
                    <th className="px-3 py-2 text-left font-medium text-muted-foreground">
                      <CalendarDays className="mr-1 inline h-3.5 w-3.5" />
                      {t('dueDate')}
                    </th>
                    <th className="px-3 py-2 text-right font-medium text-muted-foreground">{t('monthlyPayment')}</th>
                    {!isEdit && (
                      <th className="px-3 py-2 text-center font-medium text-muted-foreground w-14">
                        {tc('paid')}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {schedulePreview.map((p) => (
                    <tr key={p.number} className="hover:bg-muted/50">
                      <td className="px-3 py-2 text-muted-foreground">{p.number}</td>
                      <td className="px-3 py-2">{p.dueDate}</td>
                      <td className="px-3 py-2 text-right font-medium">
                        {formatCurrency(p.amount, formData.currency)}
                      </td>
                      {!isEdit && (
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={paidPreview.has(p.number)}
                            onChange={() => {
                              setPaidPreview(prev => {
                                const next = new Set(prev);
                                if (next.has(p.number)) next.delete(p.number);
                                else next.add(p.number);
                                return next;
                              });
                            }}
                            className="h-4 w-4 rounded border-muted-foreground"
                          />
                        </td>
                      )}
                    </tr>
                  ))}
                  {formData.totalPayments > 12 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-2 text-center text-xs text-muted-foreground">
                        ... and {formData.totalPayments - 12} more installments
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </motion.div>
          )}
        </div>
      )}

      {/* Actions — only show when not readOnly */}
      {!readOnly && (
        <div className="flex items-center justify-end gap-3 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
            >
              {tc('cancel')}
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {isLoading ? tc('loading') : isEdit ? tc('save') : t('addNew')}
          </button>
        </div>
      )}
    </motion.form>
  );
}