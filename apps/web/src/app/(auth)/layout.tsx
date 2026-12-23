import { AuthShell } from '@/features/auth/components/auth-shell';
import { SessionGate } from '@/features/auth/components/session-gate';
import { routes } from '@/lib/routes';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate require="signedOut" redirectTo={routes.overview()}>
      <AuthShell>{children}</AuthShell>
    </SessionGate>
  );
}
