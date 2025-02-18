import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
  HttpException,
  HttpStatus,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from 'src/database/database.service';
import { HashService } from 'src/hash/hash.service';
import { loginError, secret } from './const/auth.const';
import { AuthLoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UsersService } from '../users/users.service';
import { USER_ROLES } from 'src/users/const/users.enum';
import { TokenBlacklistService } from './token-blacklist.service';

@Injectable()
export class AuthService {
  constructor(
    private databaseService: DatabaseService,
    private jwtService: JwtService,
    private hashService: HashService,
    private tokenBlacklistService: TokenBlacklistService,
  ) {}

  async login(credential: AuthLoginDto) {
    const user = await this.databaseService.user.findFirst({
      where: { email: credential.email },
    });

    if (!user || user.deletedAt) {
      throw new UnauthorizedException(loginError.userNotFound);
    }

    if (this.hashService.check(credential.password, user.password) === false) {
      throw new UnauthorizedException(loginError.invalidPassword);
    }
    const { password, ...payload } = user;
    // Tạo JWT token và trả về response
    const jwt = await this.jwtService.signAsync(payload);
    return {
      accessToken: jwt,
      user: payload,
    };
  }

  // async getAuthUser(token: string) {
  //   try {
  //     const payload = await this.jwtService.verifyAsync(token, { secret });
  //     const user = await this.databaseService.user.findFirst({
  //       where: { email: payload.email },
  //     });

  //     if (!user || user.deletedAt) {
  //       throw new UnauthorizedException();
  //     }

  //     const { password, ...output } = user;

  //     return output;
  //   } catch {
  //     throw new UnauthorizedException();
  //   }
  // }

  // delay() {
  //   return new Promise((res) => {
  //     setTimeout(() => {
  //       res(true);
  //     }, 5000);
  //   });
  // }

  // change password
  async changePassword(userId: number, password: string) {
    const hashedPassword = await this.hashService.make(password);
    await this.databaseService.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }

  async isOldPasswordCorrect(
    userId: number,
    oldPassword: string,
  ): Promise<boolean> {
    const user = await this.databaseService.user.findFirst({
      where: { id: userId },
    });
    const checkPassword = this.hashService.check(oldPassword, user.password);
    if (!checkPassword) return false;
    return true;
  }

  // async logout(token: string) {
  //   this.tokenBlacklistService.addToBlacklist(token);
  //   return true;
  // }
}
