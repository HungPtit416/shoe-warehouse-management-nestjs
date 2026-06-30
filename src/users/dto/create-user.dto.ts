import { Prisma } from '@prisma/client';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Validate,
} from 'class-validator';
import { UniqueMailRule } from '../providers/unique-mail.rule';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto implements Prisma.UserCreateInput {
  @ApiProperty({ example: 'Nguyen Van A', description: 'The name of the User' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'admin@shoeshop.com', description: 'The email of the User' })
  @IsNotEmpty()
  @IsEmail()
  @Validate(UniqueMailRule)
  email: string;

  @ApiProperty({ example: 'password123', description: 'The password of the User' })
  @IsNotEmpty()
  password: string;

  @ApiPropertyOptional({ example: 1, description: 'Role ID (0: SUPER_ADMIN, 1: STAFF)' })
  @IsOptional()
  role: number;
}
