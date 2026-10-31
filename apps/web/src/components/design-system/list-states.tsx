'use client';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';

interface ListStatesProps {
  isPending: boolean;
  isError: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  /** Placeholder rows shaped like the list, shown while the first page loads. */
  skeleton: React.ReactNode;
  errorTitle: string;
  emptyTitle: string;
  children: React.ReactNode;
}

/** Every list's loading, error and empty states, so no screen ships without them: the skeleton,
 * an error with retry, or the empty block; the list itself otherwise. */
export function ListStates({
  isPending,
  isError,
  isEmpty,
  onRetry,
  skeleton,
  errorTitle,
  emptyTitle,
  children,
}: ListStatesProps) {
  const { t } = useTranslation();
  if (isPending) return skeleton;
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <p className="text-sm text-muted-foreground">{errorTitle}</p>
        <Button variant="outline" onClick={onRetry}>
          {t('actions.retry')}
        </Button>
      </div>
    );
  }
  if (isEmpty) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyTitle}</p>;
  }
  return children;
}

interface FilterTabsProps<K extends string> {
  options: readonly { key: K }[];
  value: K;
  onChange: (key: K) => void;
  label: (key: K) => string;
}

/** A row of toggle buttons for one list filter. */
export function FilterTabs<K extends string>({
  options,
  value,
  onChange,
  label,
}: FilterTabsProps<K>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ key }) => (
        <Button
          key={key}
          size="sm"
          variant={value === key ? 'secondary' : 'ghost'}
          onClick={() => onChange(key)}
        >
          {label(key)}
        </Button>
      ))}
    </div>
  );
}
