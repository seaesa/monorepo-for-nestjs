'use client';

import { useTranslation } from 'react-i18next';

import type { TaskStatus } from '@repo/contracts';

import { ToneBadge } from '@/components/design-system/tone-badge';
import type { Tone } from '@/lib/tone';

const TONES: Record<TaskStatus, Tone> = { TODO: 'neutral', IN_PROGRESS: 'info', DONE: 'success' };

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useTranslation('tasks');
  return <ToneBadge tone={TONES[status]}>{t(`statuses.${status}`)}</ToneBadge>;
}
