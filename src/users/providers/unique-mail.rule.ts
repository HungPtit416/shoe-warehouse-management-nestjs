import { Injectable } from '@nestjs/common';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { UsersService } from '../users.service';

@ValidatorConstraint({ name: 'UniqueMail', async: true })
@Injectable()
export class UniqueMailRule implements ValidatorConstraintInterface {
  constructor(private usersService: UsersService) {}

  async validate(email: string) {
    try {
      await this.usersService.findByEmail(email);
    } catch (e) {
      return true;
    }

    return false;
  }

  defaultMessage(args: ValidationArguments) {
    return `user with this email already exists`;
  }
}
