'use client';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

interface ListPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** Previous / next under a list; nothing when there is a single page. */
export function ListPagination({ page, totalPages, onPageChange }: ListPaginationProps) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.min(page - 1, totalPages))}
      >
        {t('list.previousPage')}
      </Button>
      {t('list.page', { page, last: totalPages })}
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('list.nextPage')}
      </Button>
    </nav>
  );
}
