'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { updatePaymentSchema, type UpdatePaymentInput } from '@/lib/validation';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';
import { usePayments } from '@/hooks/usePayments';

interface PaymentEditDialogProps {
  payment: Payment;
  loan: Loan;
  open: boolean;
  onClose: () => void;
}

const statusOptions = ['pending', 'paid', 'missed', 'skipped'] as const;

export function PaymentEditDialog({ payment, loan, open, onClose }: PaymentEditDialogProps) {
  const t = useTranslations('payments');
  const tc = useTranslations('common');
  const { updatePayment } = usePayments({ loanId: loan.id });

  const [status, setStatus] = useState<string>(payment.status);
  const [paidDate, setPaidDate] = useState(payment.paidDate || '');
  const [dueDate, setDueDate] = useState(payment.dueDate || '');
  const [amount, setAmount] = useState<string>(parseFloat(payment.amount).toString());
  const [paidAmount, setPaidAmount] = useState<string>(
    payment.paidAmount ? parseFloat(payment.paidAmount).toString() : parseFloat(payment.amount).toString()
  );
  const [notes, setNotes] = useState(payment.notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setStatus(payment.status);
      setPaidDate(payment.paidDate || '');
      setDueDate(payment.dueDate || '');
      setAmount(parseFloat(payment.amount).toString());
      setPaidAmount(payment.paidAmount ? parseFloat(payment.paidAmount).toString() : parseFloat(payment.amount).toString());
      setNotes(payment.notes || '');
      setErrors({});
    }
  }, [open, payment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const data: UpdatePaymentInput = {
      status: status as UpdatePaymentInput['status'],
      ...(dueDate ? { dueDate: dueDate || undefined } : {}),
      ...(amount ? ({ amount: parseFloat(amount) } as any) : {}),
      ...(paidDate ? { paidDate: paidDate || undefined } : {}),
      ...(paidAmount ? { paidAmount: parseFloat(paidAmount) } : {}),
      notes: notes || undefined,
    };

    const result = updatePaymentSchema.safeParse(data);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Record<string, unknown> = { ...result.data };
      if (!payload.paidDate) delete payload.paidDate;
      if (!payload.paidAmount) delete payload.paidAmount;
      if (!payload.notes) delete payload.notes;
      if (!payload.status) delete payload.status;

      await updatePayment(payment.id, payload);
      toast.success(tc('success'));
      onClose();
    } catch (err) {
      toast.error(tc('error'), {
        description: err instanceof Error ? err.message : tc('unknown'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    cn(
      'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground transition-colors',
      'focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring',
      errors[field] ? 'border-destructive' : 'border-input'
    );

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
            className="relative z-10 w-full max-w-md rounded-lg border bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">
                {t('editPayment')}
              </h2>
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-muted/50 p-3 text-sm">
              <p className="font-medium text-foreground">
                {t('installmentShort', { number: payment.installmentNumber })}
              </p>
              <p className="text-muted-foreground">
                {t('dueDate')}: {payment.dueDate}
              </p>
              <p className="text-muted-foreground">
                {t('amount')}: {parseFloat(payment.amount).toFixed(2)} {loan.currency}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{tc('status', { fallback: 'Status' })}</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClass('status')}
                >
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {t(`statusLabels.${opt}`)}
                    </option>
                  ))}
                </select>
                {errors.status && <p className="text-xs text-destructive">{errors.status}</p>}
              </div>

              {/* Paid date */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('dueDate')}</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={inputClass('dueDate')}
                />
                {errors.dueDate && <p className="text-xs text-destructive">{errors.dueDate}</p>}
              </div>

              {/* Installment amount */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('amount')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={inputClass('amount')}
                  placeholder={parseFloat(payment.amount).toFixed(2)}
                />
                {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
              </div>

              {/* Paid date */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('paidDate')}</label>
                <input
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className={inputClass('paidDate')}
                />
                {errors.paidDate && <p className="text-xs text-destructive">{errors.paidDate}</p>}
              </div>

              {/* Paid amount */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{t('paidAmount')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className={inputClass('paidAmount')}
                  placeholder={parseFloat(payment.amount).toFixed(2)}
                />
                {errors.paidAmount && <p className="text-xs text-destructive">{errors.paidAmount}</p>}
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{tc('notes', { fallback: 'Notes' })}</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={cn(inputClass('notes'), 'h-20 resize-none pt-2')}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
                >
                  {tc('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                >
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