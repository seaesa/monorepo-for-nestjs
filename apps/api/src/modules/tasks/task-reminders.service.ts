import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import type { Queue } from 'bullmq';

import { QueueName, ReminderJob, type ReminderJobData } from '@/infra/queue/queues';

import { reminderDelay } from './task-reminder.policy';

type Data = ReminderJobData[typeof ReminderJob.TASK_DUE];
type Target = Parameters<typeof reminderDelay>[0] & { id: string };

/**
 * One delayed job per task and due time. The due time is part of the job id, so a new schedule
 * is never swallowed by an older job with the same id; the processor drops jobs whose due time
 * no longer matches the task.
 *
 * Best-effort: the task is already saved when these run, so a Redis failure is logged, never
 * thrown (the caller would report an error for a write that succeeded).
 */
@Injectable()
export class TaskRemindersService {
  private readonly logger = new Logger(TaskRemindersService.name);

  constructor(@InjectQueue(QueueName.REMINDERS) private readonly queue: Queue<Data>) {}

  /** Call after every create/update with the task's state before the change, if any. */
  async sync(task: Target, previous?: { dueAt: Date | null }): Promise<void> {
    if (previous) await this.cancel(task.id, previous.dueAt);
    const delay = reminderDelay(task, new Date());
    if (delay === null || !task.dueAt) return;
    try {
      await this.queue.add(
        ReminderJob.TASK_DUE,
        { taskId: task.id, dueAt: task.dueAt.toISOString() },
        { jobId: jobId(task.id, task.dueAt), delay },
      );
    } catch (error) {
      this.logger.warn(`Reminder for task ${task.id} not scheduled: ${String(error)}`);
    }
  }

  async cancel(taskId: string, dueAt: Date | null): Promise<void> {
    if (!dueAt) return;
    try {
      // Also removes a finished job with the same id; BullMQ would otherwise ignore the next add.
      await this.queue.remove(jobId(taskId, dueAt));
    } catch (error) {
      // Running right now, or Redis is down: the processor re-checks the task, so it will not misfire.
      this.logger.debug(`Reminder ${taskId} not removed: ${String(error)}`);
    }
  }
}

// Job ids may not contain `:`, so the due time goes in as epoch milliseconds.
const jobId = (taskId: string, dueAt: Date) => `task-due-${taskId}-${dueAt.getTime()}`;
