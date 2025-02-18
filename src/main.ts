import helmet from 'helmet';
import { useContainer } from 'class-validator';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as bodyParser from 'body-parser';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  app.enableCors(); // Khi enable CORS, server cho phép các requests từ các origin khác có thể truy cập API của bạn

  app.enableShutdownHooks(); // Điều này giúp bạn có thể dọn dẹp tài nguyên, đóng kết nối database, ghi log... trước khi ứng dụng tắt

  app.use(helmet()); // Helmet là một middleware bảo mật cho ứng dụng web

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  // app.use((req, res, next) => {
  //   console.log('Global Middleware: Request received');

  //   next();
  // });

  await app.listen(3000);
}
bootstrap();
