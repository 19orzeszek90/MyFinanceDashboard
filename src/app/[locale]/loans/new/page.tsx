import { redirect } from 'next/navigation';

interface NewLoanPageProps {
  params: Promise<{ locale: string }>;
}

export default async function NewLoanPage({ params }: NewLoanPageProps) {
  const { locale } = await params;
  redirect(`/${locale}/loans?add=true`);
}