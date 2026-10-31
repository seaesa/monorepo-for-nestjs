'use client';

import { useTranslation } from 'react-i18next';

import { fromNow, useDeleteTaskMutation, useUpdateTaskMutation } from '@repo/client';
import type { Task } from '@repo/contracts';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { TaskStatusSelect } from './task-status-select';

/** Title and description of a task row; done tasks are struck through. */
export function TaskTitle({ task }: { task: Task }) {
  const done = task.status === 'DONE';
  return (
    <div className="max-w-md min-w-0">
      <p className={cn('truncate', done && 'text-muted-foreground line-through')}>{task.title}</p>
      {task.description ? (
        <p className="truncate text-xs text-muted-foreground">{task.description}</p>
      ) : null}
    </div>
  );
}

/** Changes a task's status in place. */
export function TaskStatus({ task }: { task: Task }) {
  const update = useUpdateTaskMutation(task.id);
  return (
    <TaskStatusSelect
      value={task.status}
      disabled={update.isPending}
      onChange={(status) => update.mutate({ status })}
    />
  );
}

/** When a task is due, relative to now. */
export function TaskDue({ task }: { task: Task }) {
  return task.dueAt ? <span className="text-muted-foreground">{fromNow(task.dueAt)}</span> : null;
}

export function TaskDelete({ task }: { task: Task }) {
  const { t } = useTranslation();
  const remove = useDeleteTaskMutation();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={remove.isPending}
      onClick={() => remove.mutate(task.id)}
    >
      {t('actions.delete')}
    </Button>
  );
}
