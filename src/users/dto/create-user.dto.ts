import { Prisma } from '@prisma/client';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Validate,
} from 'class-validator';
import { UniqueMailRule } from '../providers/unique-mail.rule';

export class CreateUserDto implements Prisma.UserCreateInput {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsEmail()
  @Validate(UniqueMailRule)
  email: string;

  @IsNotEmpty()
  password: string;

  @IsOptional()
  role: number;
}
