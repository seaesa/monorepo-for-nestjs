import type { Metadata } from 'next';

import { AuthShell } from '@/features/auth/components/auth-shell';
import { VerifyEmail } from '@/features/auth/components/verify-email';
import { getServerT } from '@/lib/locale';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT();
  return { title: t('verify.title', { ns: 'auth' }) };
}

/** Outside the `(auth)` group on purpose: a verification link must work while signed in too. */
export default async function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  const { token } = await searchParams;
  return (
    <AuthShell>
      <VerifyEmail token={typeof token === 'string' ? token : ''} />
    </AuthShell>
  );
}
