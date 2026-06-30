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
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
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

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController extends CoreController {
  constructor(
    private usersService: UsersService,
    private hashService: HashService,
  ) {
    super();
  }

  @ApiOperation({ summary: 'Get all users with pagination and filtering' })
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

  @ApiOperation({ summary: 'Create a new user' })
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

  @ApiOperation({ summary: 'Update a user by ID' })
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

  @ApiOperation({ summary: 'Reset a user password by ID' })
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

  @ApiOperation({ summary: 'Delete a user by ID' })
  @Delete(':id')
  deleteUser(@Req() req: Request, @Param('id', ParseIntPipe) id: number) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.deleteUser(id);
  }

  @ApiOperation({ summary: 'Get a user by ID' })
  @Get(':id')
  findOne(@Req() req: Request, @Param('id', ParseIntPipe) id: number) {
    const request = req as any;
    if (request.user.role !== 0 && request.user.role !== 1)
      return new UnauthorizedException(usersControllerError.notAuthorized);
    return this.usersService.findOne(id);
  }
}
