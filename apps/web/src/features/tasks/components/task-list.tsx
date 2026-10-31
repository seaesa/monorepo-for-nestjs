'use client';

import { useTranslation } from 'react-i18next';

import { useTaskPage, useTasksRealtime } from '@repo/client';
import { limits, taskStatuses, type Task } from '@repo/contracts';

import { PagedTable } from '@/components/design-system/data-table/paged-table';
import { FilterTabs } from '@/components/design-system/list-states';
import { Input } from '@/components/ui/input';
import { useDataTable } from '@/hooks/use-data-table';
import type { DataColumn } from '@/lib/data-table';

import { useTaskListUrl } from '../hooks/use-task-list-url';
import { TaskDelete, TaskDue, TaskStatus, TaskTitle } from './task-cells';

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
    id: 'actions',
    label: (t) => t('table.actions'),
    enableHiding: false,
    cell: ({ row }) => <TaskDelete task={row.original} />,
  },
];

export function TaskList() {
  const { t } = useTranslation('tasks');
  useTasksRealtime();
  const { list, update, setPage } = useTaskListUrl();
  const query = useTaskPage(list);
  // One page at a time and the API has no sort parameter, so headers do not sort.
  const table = useDataTable({
    id: 'tasks',
    columns: COLUMNS,
    data: query.data?.items ?? [],
    getRowId: (task) => task.id,
  });

  return (
    <PagedTable
      table={table}
      query={query}
      onPageChange={setPage}
      errorTitle={t('loadError')}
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
      empty={t(list.search.trim() || list.status ? 'noMatch' : 'empty')}
    />
  );
}
