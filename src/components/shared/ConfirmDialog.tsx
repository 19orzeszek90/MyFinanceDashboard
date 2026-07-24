'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, Archive } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

type ConfirmVariant = 'destructive' | 'warning' | 'archive';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  variant?: ConfirmVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
}

const variantConfig: Record<
  ConfirmVariant,
  {
    icon: React.ElementType;
    iconColor: string;
    buttonClass: string;
  }
> = {
  destructive: {
    icon: Trash2,
    iconColor: 'text-destructive',
    buttonClass: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-warning',
    buttonClass: 'bg-warning text-warning-foreground hover:bg-warning/90',
  },
  archive: {
    icon: Archive,
    iconColor: 'text-primary',
    buttonClass: 'bg-primary text-primary-foreground hover:bg-primary/90',
  },
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  variant = 'destructive',
  confirmLabel,
  cancelLabel,
  isLoading = false,
}: ConfirmDialogProps) {
  const t = useTranslations('common');
  const confirmRef = useRef<HTMLButtonElement>(null);

  const config = variantConfig[variant];
  const Icon = config.icon;

  // Focus confirm button when dialog opens
  useEffect(() => {
    if (open) {
      // Small delay to allow animation to start
      const timer = setTimeout(() => {
        confirmRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !isLoading) {
        onClose();
      }
    }

    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, onClose, isLoading]);

  // Prevent body scroll when dialog is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/50"
            onClick={!isLoading ? onClose : undefined}
            aria-hidden="true"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md rounded-lg border bg-card p-6 shadow-lg"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
          >
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  variant === 'destructive' && 'bg-destructive/10',
                  variant === 'warning' && 'bg-warning/10',
                  variant === 'archive' && 'bg-primary/10'
                )}
              >
                <Icon className={cn('h-5 w-5', config.iconColor)} />
              </div>

              <div className="flex-1">
                <h2
                  id="confirm-dialog-title"
                  className="text-lg font-semibold text-foreground"
                >
                  {title}
                </h2>
                <p
                  id="confirm-dialog-description"
                  className="mt-1 text-sm text-muted-foreground"
                >
                  {description}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
              >
                {cancelLabel || t('cancel') || 'Cancel'}
              </button>
              <button
                ref={confirmRef}
                onClick={onConfirm}
                disabled={isLoading}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50',
                  config.buttonClass
                )}
              >
                {isLoading
                  ? t('loading') || 'Loading...'
                  : confirmLabel || t('confirm') || 'Confirm'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}