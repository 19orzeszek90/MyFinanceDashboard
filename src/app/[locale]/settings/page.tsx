import { getTranslations } from 'next-intl/server';
import { ClientSettingsPage } from './ClientSettingsPage';

interface SettingsPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SettingsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'settings' });
  return { title: t('title') };
}

export default function SettingsPage() {
  return <ClientSettingsPage />;
}