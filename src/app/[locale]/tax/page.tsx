import { getTranslations } from 'next-intl/server';
import { ClientTaxThresholdPlaceholder } from './ClientTaxThresholdPlaceholder';

interface TaxThresholdPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: TaxThresholdPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'taxThreshold' });
  return { title: t('title') };
}

export default function TaxThresholdPage() {
  return <ClientTaxThresholdPlaceholder />;
}
