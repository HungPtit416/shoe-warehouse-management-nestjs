import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD } from '@nestjs/core';
import { DatabaseModule } from 'src/database/database.module';
import { HashModule } from 'src/hash/hash.module';
import { secret, expiresIn } from './const/auth.const';
import { AuthGuard } from './providers/auth.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenBlacklistService } from './token-blacklist.service';

const AppJwtModule = JwtModule.register({
  global: true,
  secret: secret,
  signOptions: { expiresIn },
});

const GlobalAuthGuard = {
  provide: APP_GUARD,
  useClass: AuthGuard,
};

@Module({
  controllers: [AuthController],
  providers: [AuthService, GlobalAuthGuard, TokenBlacklistService],
  imports: [DatabaseModule, AppJwtModule, HashModule],
  exports: [AuthService],
})
export class AuthModule {}
