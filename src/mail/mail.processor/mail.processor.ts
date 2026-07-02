import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Processor('mail')
export class MailProcessor {
  private readonly logger = new Logger(MailProcessor.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail', // or use host, port for other SMTP
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  @Process('sendMail')
  async handleSendMail(job: Job) {
    const { to, subject, text, html, attachments } = job.data;
    this.logger.log(`Processing email job for ${to}`);
    
    if (!this.configService.get<string>('SMTP_USER')) {
      this.logger.warn('SMTP_USER not configured, skipping actual email send');
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"ShoeShop" <${this.configService.get<string>('SMTP_USER')}>`,
        to,
        subject,
        text,
        html,
        attachments,
      });
      this.logger.log(`Email successfully sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error.stack);
      throw error;
    }
  }
}
