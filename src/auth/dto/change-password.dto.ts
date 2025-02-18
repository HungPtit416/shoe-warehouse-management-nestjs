import {
  IsString,
  MinLength,
  IsNotEmpty,
  IsEmail,
  Validate,
} from 'class-validator';

export class ChangePasswordDto {
  @IsNotEmpty()
  @IsString()
  oldPassword: string;

  @IsNotEmpty()
  @IsString()
  newPassword: string;
}
