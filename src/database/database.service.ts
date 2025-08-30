import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';

@Injectable()
export class DatabaseService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(private configService: ConfigService) {
    const env = process.env.NODE_ENV || 'development';
    console.log(`Current environment: ${env}`);

    // Use absolute paths to ensure Prisma can find the files
    const basePath = join(process.cwd(), 'prisma');

    let dbUrl;
    if (env === 'production') {
      dbUrl = `file:${join(basePath, 'prod.db')}`;
    } else if (env === 'test') {
      dbUrl = `file:${join(basePath, 'test.db')}`;
    } else {
      dbUrl = `file:${join(basePath, 'dev.db')}`;
    }

    console.log(`Using database URL: ${dbUrl}`);

    super({
      log: ['query', 'info', 'warn', 'error'],
      errorFormat: 'pretty',
      datasources: {
        db: {
          url: dbUrl,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
