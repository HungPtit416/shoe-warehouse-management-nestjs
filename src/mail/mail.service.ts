import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@InjectQueue('mail') private mailQueue: Queue) {}

  async sendEmail(
    to: string,
    subject: string,
    text: string,
    html?: string,
    attachments?: any[],
  ) {
    try {
      await this.mailQueue.add('sendMail', {
        to,
        subject,
        text,
        html,
        attachments,
      });
      this.logger.log(`Added mail to queue for ${to}`);
    } catch (error) {
      this.logger.error(`Error adding mail to queue for ${to}`, error.stack);
    }
  }
}
