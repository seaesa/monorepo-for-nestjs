'use client';

import { Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  fromNow,
  useDeleteTaskMutation,
  useTaskFeed,
  useTasksRealtime,
  useUpdateTaskMutation,
} from '@repo/client';
import { limits, taskStatuses, type Task } from '@repo/contracts';

import { DataTable } from '@/components/design-system/data-table/data-table';
import { FilterTabs, ListStates } from '@/components/design-system/list-states';
import { Text } from '@/components/design-system/text';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDataTable } from '@/hooks/use-data-table';
import type { DataColumn } from '@/lib/data-table';

import { useTaskListUrl } from '../hooks/use-task-list-url';

import { TaskListSkeleton } from './task-list-skeleton';
import { TaskStatusSelect } from './task-status-select';

const FILTERS = (['all', ...taskStatuses] as const).map((key) => ({ key }));

const COLUMNS: DataColumn<Task>[] = [
  {
    id: 'title',
    label: (t) => t('tasks:fields.title'),
    enableHiding: false,
    cell: ({ row }) => <TaskTitle task={row.original} />,
  },
  {
    id: 'status',
    label: (t) => t('tasks:fields.status'),
    cell: ({ row }) => <TaskStatus task={row.original} />,
  },
  {
    id: 'dueAt',
    label: (t) => t('tasks:fields.dueAt'),
    cell: ({ row }) => <TaskDue task={row.original} />,
  },
  {
    id: 'createdAt',
    label: (t) => t('tasks:fields.createdAt'),
    cell: ({ row }) => (
      <Text size="sm" as="span" tone="muted">
        {fromNow(row.original.createdAt)}
      </Text>
    ),
  },
  {
    id: 'actions',
    label: (t) => t('table.actions'),
    enableHiding: false,
    cell: ({ row }) => <TaskDelete task={row.original} />,
  },
];

export function TaskList() {
  const { t } = useTranslation('tasks');
  useTasksRealtime();
  const { list, update } = useTaskListUrl();
  const { query, tasks } = useTaskFeed(list);
  // Rows come a page at a time, so headers do not sort: the server's order stands.
  const table = useDataTable({
    id: 'tasks',
    columns: COLUMNS,
    data: tasks,
    getRowId: (task) => task.id,
  });
  const emptyText = list.search.trim() || list.status ? 'noMatch' : 'empty';

  return (
    <ListStates
      isPending={query.isPending}
      isError={query.isLoadingError}
      isEmpty={false}
      onRetry={() => void query.refetch()}
      skeleton={<TaskListSkeleton />}
      errorTitle={t('loadError')}
      emptyTitle=""
    >
      <DataTable
        table={table}
        toolbar={
          <>
            <FilterTabs
              options={FILTERS}
              value={list.status ?? 'all'}
              onChange={(key) => update({ status: key === 'all' ? null : key })}
              label={(key) => (key === 'all' ? t('filters.all') : t(`statuses.${key}`))}
            />
            <Input
              type="search"
              className="h-8 sm:max-w-60"
              maxLength={limits.search.max}
              value={list.search}
              onChange={(event) => update({ q: event.target.value })}
              placeholder={t('search')}
              aria-label={t('search')}
            />
          </>
        }
        empty={
          <div className="flex flex-col gap-1">
            <Text size="sm" weight="medium">
              {t(`${emptyText}.title`)}
            </Text>
            <Text size="sm" tone="muted">
              {t(`${emptyText}.description`)}
            </Text>
          </div>
        }
        footer={query.hasNextPage ? <LoadMore query={query} /> : null}
      />
    </ListStates>
  );
}

function LoadMore({ query }: { query: ReturnType<typeof useTaskFeed>['query'] }) {
  const { t } = useTranslation('tasks');
  return (
    <>
      {query.isFetchNextPageError ? (
        <Text size="sm" tone="muted">
          {t('loadError')}
        </Text>
      ) : null}
      <Button
        variant="outline"
        disabled={query.isFetchingNextPage}
        onClick={() => void query.fetchNextPage()}
      >
        {query.isFetchingNextPage ? t('loading', { ns: 'common' }) : t('loadMore')}
      </Button>
    </>
  );
}

/** Title and description of a task row; done tasks are struck through. */
function TaskTitle({ task }: { task: Task }) {
  const isDone = task.status === 'DONE';
  return (
    <div className="max-w-md min-w-0">
      <Text size="sm" isTruncated tone={isDone ? 'muted' : 'default'} isStruck={isDone}>
        {task.title}
      </Text>
      {task.description ? (
        <Text isTruncated size="xs" tone="muted">
          {task.description}
        </Text>
      ) : null}
    </div>
  );
}

/** Changes a task's status in place. */
function TaskStatus({ task }: { task: Task }) {
  const update = useUpdateTaskMutation(task.id);
  return <TaskStatusSelect value={task.status} onChange={(status) => update.mutate({ status })} />;
}

/** When a task is due, relative to now. */
function TaskDue({ task }: { task: Task }) {
  return task.dueAt ? (
    <Text size="sm" as="span" tone="muted">
      {fromNow(task.dueAt)}
    </Text>
  ) : null;
}

/** Deletes a task after confirmation. */
function TaskDelete({ task }: { task: Task }) {
  const { t } = useTranslation('tasks');
  const remove = useDeleteTaskMutation();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const deleteLabel = t('actions.delete', { ns: 'common' });

  return (
    <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={deleteLabel}
            disabled={remove.isPending}
          />
        }
      >
        <HugeiconsIcon icon={Delete02Icon} />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
          <AlertDialogDescription>{t('deleteDescription')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('actions.cancel', { ns: 'common' })}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              setIsConfirmOpen(false);
              remove.mutate(task.id);
            }}
          >
            {deleteLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
