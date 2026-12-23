import type { Metadata } from 'next';

import { AuthCard } from '@/features/auth/components/auth-card';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('login.title', { ns: 'auth' }) };
}

export default function LoginPage() {
  return <AuthCard variant="login" />;
}
