import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  ValidationPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { CoreController } from 'src/core/core.controller';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import * as path from 'path';
import { USER_ROLES } from './const/users.enum';
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';
import { HashService } from 'src/hash/hash.service';
import { usersControllerError } from './const/users.const';
import { UserFilterDto } from './dto/user-filter.dto';

@Controller('users')
export class UsersController extends CoreController {
  constructor(
    private usersService: UsersService,
    private hashService: HashService,
  ) {
    super();
  }

  @Get()
  async findAll(@Req() req: Request, @Query() filterDto: UserFilterDto) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1) {
      throw new UnauthorizedException(usersControllerError.notAuthorized);
    }

    const { data, totalUsers, totalPages } =
      await this.usersService.findAll(filterDto);

    return {
      data,
      metadata: {
        totalUsers,
        totalPages,
        currentPage: filterDto.page || 1,
        limit: filterDto.limit || 10,
      },
    };
  }

  @Post()
  createUser(
    @Req() req: Request,
    @Body(ValidationPipe) createUserDto: CreateUserDto,
  ) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.createUser(createUserDto);
  }

  @Patch(':id')
  updateUser(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
  ) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.updateUser(id, updateUserDto);
  }

  @Patch(':id/reset-password')
  async resetPassword(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
  ) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.resetPassword(id);
  }

  @Delete(':id')
  deleteUser(@Req() req: Request, @Param('id', ParseIntPipe) id: number) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.deleteUser(id);
  }

  @Get(':id')
  findOne(@Req() req: Request, @Param('id', ParseIntPipe) id: number) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.findOne(id);
  }
}
