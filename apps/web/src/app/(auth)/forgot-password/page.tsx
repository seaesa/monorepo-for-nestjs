import type { Metadata } from 'next';

import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('forgot.title', { ns: 'auth' }) };
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
