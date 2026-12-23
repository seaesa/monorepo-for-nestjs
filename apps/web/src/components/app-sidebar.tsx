'use client';

import { DashboardSquare01Icon, Settings01Icon, Task01Icon } from '@hugeicons/core-free-icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { NavItem } from '@/components/design-system/nav-item';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { routes } from '@/lib/routes';
import { SITE_NAME } from '@/lib/site';

/** The menu of the signed-in app: a new page gets its line in `pages`. `footer` holds the
 * signed-in user, which belongs to the auth feature. */
export function AppSidebar({ footer }: { footer: ReactNode }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const pages = [
    {
      href: routes.overview(),
      icon: DashboardSquare01Icon,
      label: t('overview.title', { ns: 'tasks' }),
    },
    { href: routes.tasks(), icon: Task01Icon, label: t('title', { ns: 'tasks' }) },
    { href: routes.settings(), icon: Settings01Icon, label: t('settings.title') },
  ];
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href={routes.overview()} />}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">
                {SITE_NAME.charAt(0)}
              </span>
              <span className="truncate font-semibold">{SITE_NAME}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {pages.map((page) => (
              <NavItem key={page.href} {...page} isActive={pathname.startsWith(page.href)} />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>{footer}</SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
