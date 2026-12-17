import { TransactionHost } from '@nestjs-cls/transactional';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import type { OnApplicationBootstrap } from '@nestjs/common';
import type { Job } from 'bullmq';

import { appLinks } from '@repo/contracts';

import { AppConfig } from '@/config/app-config.service';
import { translator } from '@/infra/i18n/translator';
import type { PrismaTx } from '@/infra/prisma/transaction';
import { PushService } from '@/infra/push/push.service';
import { QueueName, ReminderJob, type ReminderJobData } from '@/infra/queue/queues';
import { UsersService } from '@/modules/users/users.service';

import { isReminderDue } from './task-reminder.policy';

/** Runs in the worker process only (registered in WorkerModule). */
@Processor(QueueName.REMINDERS)
export class TaskReminderProcessor extends WorkerHost implements OnApplicationBootstrap {
  constructor(
    private readonly db: TransactionHost<PrismaTx>,
    private readonly push: PushService,
    private readonly config: AppConfig,
    private readonly users: UsersService,
  ) {
    super();
  }

  onApplicationBootstrap(): void {
    this.worker.concurrency = this.config.get('WORKER_CONCURRENCY');
  }

  async process(job: Job): Promise<void> {
    if (job.name !== ReminderJob.TASK_DUE) throw new Error(`Unknown reminder job: ${job.name}`);
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- job.name was checked above; producers are typed by ReminderJobData
    const { taskId, dueAt } = job.data as ReminderJobData[typeof ReminderJob.TASK_DUE];

    const task = await this.db.tx.task.findUnique({ where: { id: taskId } });
    if (!task || !isReminderDue(task, new Date(), dueAt)) return;
    const owner = await this.users.findById(task.ownerId);
    if (!owner) return;

    const t = translator(owner.locale, 'push');
    await this.push.toUser(task.ownerId, {
      title: t('taskDue.title'),
      body: t('taskDue.body', { title: task.title }),
      data: { url: appLinks.mobile.task(task.id) },
    });
  }
}
