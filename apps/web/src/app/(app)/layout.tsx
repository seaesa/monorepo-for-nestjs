import { TextLink } from '@/components/design-system/text-link';
import { SessionGate } from '@/features/auth/components/session-gate';
import { AppNav } from '@/features/settings/components/app-nav';
import { routes } from '@/lib/routes';
import { SITE_NAME } from '@/lib/site';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate require="signedIn" redirectTo={routes.login()}>
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-6">
        <header className="flex items-center justify-between py-6">
          <TextLink href={routes.tasks()} isStrong>
            {SITE_NAME}
          </TextLink>
          <AppNav />
        </header>
        <main className="flex-1 pb-16">{children}</main>
      </div>
    </SessionGate>
  );
}
