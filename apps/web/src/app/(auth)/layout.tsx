import { SessionGate } from '@/features/auth/components/session-gate';
import { routes } from '@/lib/routes';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate require="signedOut" redirectTo={routes.overview()}>
      <main className="flex min-h-dvh items-center justify-center px-6">{children}</main>
    </SessionGate>
  );
}
