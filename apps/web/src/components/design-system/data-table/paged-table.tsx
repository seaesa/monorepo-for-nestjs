'use client';

import type { RowData } from '@tanstack/react-table';

import { Skeleton } from '@/components/ui/skeleton';

import { ListPagination } from '../list-pagination';
import { ListStates } from '../list-states';

import { DataTable, type DataTableProps } from './data-table';

interface PagedTableProps<TData extends RowData> extends Omit<DataTableProps<TData>, 'footer'> {
  /** The page query (`useXPage`): `{ items, meta }` from a paginated contract route. */
  query: {
    isPending: boolean;
    isError: boolean;
    data?: { meta: { page: number; totalPages: number } };
    refetch: () => unknown;
  };
  onPageChange: (page: number) => void;
  errorTitle: string;
}

/** One page of a server list: loading and error states, the table, then the pager. */
export function PagedTable<TData extends RowData>({
  query,
  onPageChange,
  errorTitle,
  ...table
}: PagedTableProps<TData>) {
  const meta = query.data?.meta;
  return (
    <ListStates
      isPending={query.isPending}
      isError={query.isError}
      isEmpty={false}
      onRetry={() => void query.refetch()}
      skeleton={<Skeleton className="h-48 rounded-xl" />}
      errorTitle={errorTitle}
      emptyTitle=""
    >
      <DataTable
        {...table}
        footer={
          meta ? (
            <ListPagination
              page={meta.page}
              totalPages={meta.totalPages}
              onPageChange={onPageChange}
            />
          ) : null
        }
      />
    </ListStates>
  );
}
