import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { DatabaseModule } from '../database/database.module';
import { StorageModule } from 'src/storage/storage.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [DatabaseModule, StorageModule, MailModule],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
