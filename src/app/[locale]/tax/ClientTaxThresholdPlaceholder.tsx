'use client';

import { useTranslations } from 'next-intl';
import { ReceiptText, Construction } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';

export function ClientTaxThresholdPlaceholder() {
  const t = useTranslations('taxThreshold');

  return (
    <div>
      <PageHeader title={t('title')} />
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <ReceiptText className="h-7 w-7 text-primary" />
        </div>
        <h2 className="mb-2 text-lg font-semibold text-foreground">{t('comingSoon')}</h2>
        <p className="max-w-md text-sm text-muted-foreground">{t('description')}</p>
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <Construction className="h-4 w-4" />
          {t('placeholder')}
        </div>
      </div>
    </div>
  );
}
