'use client';

import { useTranslation } from 'react-i18next';

import { taskStatuses, type TaskStatus } from '@repo/contracts';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { TaskStatusBadge } from './task-status-badge';

export function TaskStatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation('tasks');
  const items = taskStatuses.map((status) => ({ value: status, label: t(`statuses.${status}`) }));
  return (
    <Select
      items={items}
      value={value}
      disabled={disabled}
      onValueChange={(next) => next && onChange(next)}
    >
      <SelectTrigger size="sm" aria-label={t('fields.status')}>
        <SelectValue>
          <TaskStatusBadge status={value} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            <TaskStatusBadge status={item.value} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
