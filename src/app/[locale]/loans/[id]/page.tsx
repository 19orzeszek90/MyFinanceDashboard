import { getTranslations } from 'next-intl/server';
import { ClientLoanDetailPage } from './ClientLoanDetailPage';

interface LoanDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: LoanDetailPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'loans' });
  return { title: t('editLoan') };
}

export default async function LoanDetailPage({ params }: LoanDetailPageProps) {
  const { id } = await params;
  return <ClientLoanDetailPage id={id} />;
}