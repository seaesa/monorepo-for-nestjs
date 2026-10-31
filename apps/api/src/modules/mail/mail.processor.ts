import { Processor, WorkerHost } from '@nestjs/bullmq';
import type { OnApplicationBootstrap } from '@nestjs/common';
import type { Job } from 'bullmq';

import { appLinks } from '@repo/contracts';

import { AppConfig } from '@/config/app-config.service';
import { translator } from '@/infra/i18n/translator';
import { MailerService } from '@/infra/mailer/mailer.service';
import { MailJob, type MailJobData, QueueName } from '@/infra/queue/queues';
import { RealtimeService } from '@/infra/realtime/realtime.service';

import { renderActionEmail } from './templates/action-email';

/** Consumer side: runs in the worker process only (registered in WorkerModule). */
@Processor(QueueName.MAIL)
export class MailProcessor extends WorkerHost implements OnApplicationBootstrap {
  constructor(
    private readonly realtime: RealtimeService,
    private readonly mailer: MailerService,
    private readonly config: AppConfig,
  ) {
    super();
  }

  onApplicationBootstrap(): void {
    this.worker.concurrency = this.config.get('WORKER_CONCURRENCY');
  }

  async process(job: Job): Promise<void> {
    switch (job.name) {
      case MailJob.WELCOME:
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- job.name selects the payload type; producers are typed by MailJobData
        return this.welcome(job.data as MailJobData[typeof MailJob.WELCOME]);
      case MailJob.PASSWORD_RESET:
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- job.name selects the payload type; producers are typed by MailJobData
        return this.passwordReset(job.data as MailJobData[typeof MailJob.PASSWORD_RESET]);
      case MailJob.VERIFY_EMAIL:
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- job.name selects the payload type; producers are typed by MailJobData
        return this.verifyEmail(job.data as MailJobData[typeof MailJob.VERIFY_EMAIL]);
      default:
        throw new Error(`Unknown mail job: ${job.name}`);
    }
  }

  private async welcome({
    userId,
    email,
    name,
    locale,
  }: MailJobData[typeof MailJob.WELCOME]): Promise<void> {
    const t = translator(locale, 'email');
    const content = await renderActionEmail({
      locale,
      subject: t('welcome.title', { name }),
      greeting: t('greeting'),
      intro: t('welcome.body'),
      action: t('welcome.action'),
      href: this.config.get('WEB_APP_URL'),
      footer: t('welcome.footer'),
    });
    await this.mailer.send({ to: email, ...content });
    this.realtime.toUser(userId, 'notification', {
      id: crypto.randomUUID(),
      title: t('welcome.title', { name }),
      body: t('welcome.body'),
      createdAt: new Date().toISOString(),
    });
  }

  private async passwordReset({
    email,
    token,
    locale,
  }: MailJobData[typeof MailJob.PASSWORD_RESET]): Promise<void> {
    const t = translator(locale, 'email');
    const content = await renderActionEmail({
      locale,
      subject: t('passwordReset.subject'),
      greeting: t('greeting'),
      intro: t('passwordReset.intro'),
      action: t('passwordReset.action'),
      href: this.webLink(appLinks.web.resetPassword(), token),
      footer: t('passwordReset.footer'),
    });
    await this.mailer.send({ to: email, ...content });
  }

  private async verifyEmail({
    email,
    token,
    locale,
  }: MailJobData[typeof MailJob.VERIFY_EMAIL]): Promise<void> {
    const t = translator(locale, 'email');
    const content = await renderActionEmail({
      locale,
      subject: t('verifyEmail.subject'),
      greeting: t('greeting'),
      intro: t('verifyEmail.intro'),
      action: t('verifyEmail.action'),
      href: this.webLink(appLinks.web.verifyEmail(), token),
      footer: t('verifyEmail.footer'),
    });
    await this.mailer.send({ to: email, ...content });
  }

  private webLink(path: string, token: string): string {
    return `${this.config.get('WEB_APP_URL')}${path}?token=${encodeURIComponent(token)}`;
  }
}
