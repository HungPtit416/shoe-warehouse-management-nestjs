import { Injectable } from '@nestjs/common';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { UsersService } from '../users.service';

@ValidatorConstraint({ name: 'ExistUsers', async: true })
@Injectable()
export class ExistUsersRule implements ValidatorConstraintInterface {
  constructor(private usersService: UsersService) {}

  async validate(ids: number[]) {
    const promises = ids.map((id) => this.usersService.findOne(id));
    return Promise.all(promises)
      .then(() => true)
      .catch(() => false);
  }

  defaultMessage(args: ValidationArguments) {
    return `one or more non-existent users detected`;
  }
}
