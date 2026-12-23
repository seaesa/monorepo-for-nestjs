import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, type OnApplicationBootstrap } from '@nestjs/common';
import type { Job, Queue } from 'bullmq';

import { FilesJob, QueueName } from '@/infra/queue/queues';

import { FilesService } from './files.service';

const EVERY_HOUR = '0 * * * *';

/** Runs in the worker process only (registered in WorkerModule). */
@Processor(QueueName.FILES)
export class FilesProcessor extends WorkerHost implements OnApplicationBootstrap {
  private readonly logger = new Logger(FilesProcessor.name);

  constructor(
    private readonly files: FilesService,
    @InjectQueue(QueueName.FILES) private readonly queue: Queue,
  ) {
    super();
  }

  /** Every worker registers the same schedule; BullMQ keeps one and runs it once. */
  async onApplicationBootstrap(): Promise<void> {
    const name = FilesJob.REMOVE_UNUSED;
    await this.queue.upsertJobScheduler(name, { pattern: EVERY_HOUR }, { name });
  }

  /** Deleted files and uploads never confirmed, once they are a day old. */
  async process(job: Job): Promise<void> {
    if (job.name !== FilesJob.REMOVE_UNUSED) throw new Error(`Unknown files job: ${job.name}`);
    const count = await this.files.removeUnused();
    this.logger.log(`Removed ${count} unused files`);
  }
}
