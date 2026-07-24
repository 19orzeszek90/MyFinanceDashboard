import { getTranslations } from 'next-intl/server';
import { ClientObligationsPage } from './ClientObligationsPage';

interface ObligationsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ObligationsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'obligations' });
  return { title: t('title') };
}

export default function ObligationsPage() {
  return <ClientObligationsPage />;
}