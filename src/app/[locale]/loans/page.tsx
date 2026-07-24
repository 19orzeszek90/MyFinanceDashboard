import { getTranslations } from 'next-intl/server';
import { ClientLoansPage } from './ClientLoansPage';

interface LoansPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: LoansPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'loans' });
  return { title: t('title') };
}

export default function LoansPage() {
  return <ClientLoansPage />;
}