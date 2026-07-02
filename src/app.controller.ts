import { Controller, Get, Post, Body, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { I18n, I18nContext } from 'nestjs-i18n';
import { MailService } from './mail/mail.service';
import { StorageService } from './storage/storage.service';

@Controller('test')
export class AppController {
  constructor(
    private readonly mailService: MailService,
    private readonly storageService: StorageService,
  ) {}

  @Get('hello')
  getHello(@I18n() i18n: I18nContext): string {
    return i18n.t('test.greeting');
  }

  @Post('mail')
  async testMail(@Body('to') to: string) {
    if (!to) return { success: false, message: 'Missing "to" in body' };
    await this.mailService.sendEmail(
      to,
      'Test Email from NestJS',
      'This is a test email sent using Nodemailer and Bull Queue.',
      '<b>This is a test email sent using Nodemailer and Bull Queue.</b>',
    );
    return { success: true, message: 'Email job added to queue' };
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async testUpload(@UploadedFile() file: Express.Multer.File) {
    if (!file) return { success: false, message: 'No file uploaded' };
    const url = await this.storageService.uploadFile(file);
    return { success: true, url };
  }
}
