import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  ValidationPipe,
  Patch,
  UnauthorizedException,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthLoginDto } from './dto/login.dto';
import { SkipAuth } from './decorators/skip-auth.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { Request } from 'express';
import { changePasswordErrorMessage } from './const/auth.const';

@ApiTags('Auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @SkipAuth()
  @Post('login')
  login(@Req() req: Request, @Body(ValidationPipe) credential: AuthLoginDto) {
    return this.authService.login(credential);
  }

  @Get('user')
  getUser(@Req() request: Request) {
    const [type, accessToken] = request.headers.authorization?.split(' ') ?? [];
    const token = type === 'Bearer' ? accessToken : undefined;
    return this.authService.getAuthUser(token);
  }

  //change password
  @Patch('password-change')
  async changePassword(
    @Req() req: Request,
    @Body(ValidationPipe) changePasswordDto: ChangePasswordDto,
  ) {
    const request = req as any;
    console.log(request.user);
    const userId = request.user.id;
    const isOldPasswordValid = await this.authService.isOldPasswordCorrect(
      userId,
      changePasswordDto.oldPassword,
    );
    console.log(isOldPasswordValid);
    if (!isOldPasswordValid)
      throw new BadRequestException(
        changePasswordErrorMessage.invalidOldPassword,
      );

    await this.authService.changePassword(
      userId,
      changePasswordDto.newPassword,
    );

    return { message: 'changed passsword successfully' };
  }

  @Post('logout')
  async logout(@Req() req: Request) {
    const request = req as any;
    const token = this.extractTokenFromHeader(request);
    await this.authService.logout(token);
    return { message: 'Logged out successfully' };
  }

  private extractTokenFromHeader(request: Request): string {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return token;
  }
}
