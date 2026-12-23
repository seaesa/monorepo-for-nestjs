'use client';

import { useTranslation } from 'react-i18next';

import { fromNow, useTaskPage } from '@repo/client';

import { ListStates } from '@/components/design-system/list-states';
import { Text } from '@/components/design-system/text';
import { TextLink } from '@/components/design-system/text-link';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { routes } from '@/lib/routes';

import { TaskStatusBadge } from './task-status-badge';

const SHOWN = 5;

/** The newest tasks: the first rows of the list page, which it shares its cache with. */
export function RecentTasks() {
  const { t } = useTranslation('tasks');
  const query = useTaskPage({ search: '', page: 1 });
  const tasks = query.data?.items.slice(0, SHOWN) ?? [];
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t('overview.recent')}</CardTitle>
        <CardAction>
          <TextLink href={routes.tasks()}>{t('overview.viewAll')}</TextLink>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ListStates
          isPending={query.isPending}
          isError={query.isError}
          isEmpty={tasks.length === 0}
          onRetry={() => void query.refetch()}
          skeleton={<Skeleton className="h-32" />}
          errorTitle={t('loadError')}
          emptyTitle={t('empty')}
        >
          <ul className="flex flex-col gap-3">
            {tasks.map((task) => (
              <li key={task.id} className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <Text size="sm" weight="medium" isTruncated>
                    {task.title}
                  </Text>
                  <Text size="xs" tone="muted">
                    {fromNow(task.createdAt)}
                  </Text>
                </div>
                <TaskStatusBadge status={task.status} />
              </li>
            ))}
          </ul>
        </ListStates>
      </CardContent>
    </Card>
  );
}
