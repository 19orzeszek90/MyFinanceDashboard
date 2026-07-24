import { getTranslations } from 'next-intl/server';
import { ClientSavingsPage } from './ClientSavingsPage';

export default async function SavingsPage() {
  const t = await getTranslations('savings');
  return <ClientSavingsPage />;
}