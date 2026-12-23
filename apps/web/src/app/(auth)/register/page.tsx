import type { Metadata } from 'next';

import { AuthCard } from '@/features/auth/components/auth-card';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('register.title', { ns: 'auth' }) };
}

export default function RegisterPage() {
  return <AuthCard variant="register" />;
}
