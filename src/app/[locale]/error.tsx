'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  const t = useTranslations('common');

  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center py-24"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="h-8 w-8 text-destructive" />
      </div>

      <h2 className="mb-2 text-xl font-bold text-foreground">
        {t('error')}
      </h2>

      <p className="mb-1 max-w-md text-center text-sm text-muted-foreground">
        {error.message || 'Wystąpił nieoczekiwany błąd podczas ładowania panelu głównego.'}
      </p>

      {error.digest && (
        <p className="mb-6 text-[11px] text-muted-foreground/60">
          ID: {error.digest}
        </p>
      )}

      <button
        onClick={reset}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <RefreshCw className="h-4 w-4" />
        Spróbuj ponownie
      </button>
    </motion.div>
  );
}
