import { Controller, Get } from '@nestjs/common';
import { I18n, I18nContext } from 'nestjs-i18n';

@Controller('test')
export class AppController {
  @Get('hello')
  getHello(@I18n() i18n: I18nContext): string {
    return i18n.t('test.greeting');
  }
}
