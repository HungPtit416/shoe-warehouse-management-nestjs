import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { HashModule } from 'src/hash/hash.module';
import { UniqueMailRule } from './providers/unique-mail.rule';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ExistUsersRule } from './providers/exist-users.rule';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  imports: [
    DatabaseModule,
    HashModule,
    MulterModule.register({
      dest: './uploads',
    }),
  ],
  controllers: [UsersController],
  providers: [UsersService, UniqueMailRule, ExistUsersRule],
  exports: [UsersService, UniqueMailRule, ExistUsersRule],
})
export class UsersModule {}
