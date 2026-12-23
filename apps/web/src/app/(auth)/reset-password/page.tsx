import type { Metadata } from 'next';

import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('reset.title', { ns: 'auth' }) };
}

export default async function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === 'string' ? token : ''} />;
}
