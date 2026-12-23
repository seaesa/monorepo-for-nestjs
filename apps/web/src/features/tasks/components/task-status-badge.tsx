'use client';

import { useTranslation } from 'react-i18next';

import type { TaskStatus } from '@repo/contracts';

import { Badge, type BadgeProps } from '@/components/reui/badge';

const VARIANTS = {
  TODO: 'secondary',
  IN_PROGRESS: 'info-light',
  DONE: 'success-light',
} as const satisfies Record<TaskStatus, BadgeProps['variant']>;

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useTranslation('tasks');
  return (
    <Badge variant={VARIANTS[status]} radius="full">
      {t(`statuses.${status}`)}
    </Badge>
  );
}
