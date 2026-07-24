import { getTranslations } from 'next-intl/server';
import { ClientDashboard } from '@/components/dashboard/ClientDashboard';

interface DashboardPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: DashboardPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  return {
    title: 'My Finance Dashboard',
  };
}

export default async function DashboardPage() {
  return <ClientDashboard />;
}