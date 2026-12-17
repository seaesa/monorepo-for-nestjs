import { Module } from '@nestjs/common';

import { InfraModule } from './infra/infra.module';
import { MailProcessor } from './modules/mail/mail.processor';
import { TaskReminderProcessor } from './modules/tasks/task-reminder.processor';
import { UsersModule } from './modules/users/users.module';

/** Background job processors. Runs as a separate process: `node dist/worker.js`. */
@Module({
  imports: [InfraModule, UsersModule],
  providers: [MailProcessor, TaskReminderProcessor],
})
export class WorkerModule {}
