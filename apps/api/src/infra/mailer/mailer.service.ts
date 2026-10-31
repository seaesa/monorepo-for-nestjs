import { Injectable, Logger } from '@nestjs/common';
import { createTransport, type Transporter } from 'nodemailer';

import { AppConfig } from '../../config/app-config.service';

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/** Sends email over SMTP; without `SMTP_URL` it only logs, so local dev and tests need no server. */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly transport: Transporter | undefined;
  private readonly from: string;

  constructor(config: AppConfig) {
    const url = config.get('SMTP_URL');
    this.transport = url === undefined ? undefined : createTransport(url);
    this.from = config.get('MAIL_FROM');
  }

  async send(email: OutgoingEmail): Promise<void> {
    if (!this.transport) {
      this.logger.log(`SMTP_URL unset; not sending "${email.subject}" to ${email.to}`);
      return;
    }
    await this.transport.sendMail({ from: this.from, ...email });
  }
}
