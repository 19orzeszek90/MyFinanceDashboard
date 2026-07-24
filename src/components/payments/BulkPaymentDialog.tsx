'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckSquare } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import type { Payment } from '@/types/payment';
import type { Loan } from '@/types/loan';

interface BulkPaymentDialogProps {
  open: boolean;
  onClose: () => void;
  payments: Payment[];
  loanMap: Map<string, Loan>;
  onBulkMark: (paymentIds: string[], paidDate?: string) => Promise<void>;
}

export function BulkPaymentDialog({
  open,
  onClose,
  payments,
  loanMap,
  onBulkMark,
}: BulkPaymentDialogProps) {
  const t = useTranslations('payments');
  const tc = useTranslations('common');

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [paidDate, setPaidDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset selection when dialog opens
  const handleOpen = useCallback(() => {
    setSelected(new Set());
    setPaidDate(new Date().toISOString().split('T')[0]);
  }, []);

  const togglePayment = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    if (selected.size === payments.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(payments.map((p) => p.id)));
    }
  }, [payments, selected]);

  const handleSubmit = async () => {
    if (selected.size === 0) return;
    setIsSubmitting(true);
    try {
      await onBulkMark(Array.from(selected), paidDate || undefined);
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

  const pendingPayments = payments.filter((p) => p.status === 'pending');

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
            className="relative z-10 flex max-h-[80vh] w-full max-w-lg flex-col rounded-lg border bg-card shadow-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b p-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {t('bulkPaid')}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {pendingPayments.length} {t('pendingPayments', { fallback: 'pending payments' })}
                </p>
              </div>
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg p-1.5 transition-colors hover:bg-muted text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Select all + date */}
            <div className="flex items-center gap-3 border-b px-4 py-3">
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.size === payments.length && payments.length > 0}
                  onChange={toggleAll}
                  className="rounded border-muted-foreground"
                />
                {tc('selectAll', { fallback: 'Select all' })}
              </label>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{t('paidDate')}</span>
                <input
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className="h-8 rounded-lg border border-input bg-background px-2 text-sm text-foreground"
                />
              </div>
            </div>

            {/* Payment list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {payments.map((payment) => {
                const loan = loanMap.get(payment.loanId);
                const isSelected = selected.has(payment.id);
                return (
                  <label
                    key={payment.id}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-lg p-2.5 transition-colors',
                      isSelected ? 'bg-primary/5' : 'hover:bg-muted/50'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => togglePayment(payment.id)}
                      className="rounded border-muted-foreground"
                    />
                    <div className="flex min-w-0 flex-1 items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {t('installmentShort', { number: payment.installmentNumber })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {loan?.name || '—'} · {formatDate(payment.dueDate)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {formatCurrency(payment.amount, loan?.currency || 'PLN')}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t p-4">
              <span className="text-sm text-muted-foreground">
                {selected.size} selected
              </span>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
                >
                  {tc('cancel')}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={selected.size === 0 || isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                >
                  <CheckSquare className="h-4 w-4" />
                  {isSubmitting ? tc('loading') : t('markPaid')}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}