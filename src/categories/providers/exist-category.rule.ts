import { Injectable } from '@nestjs/common';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { CategoriesService } from '../categories.service';

@ValidatorConstraint({ name: 'ExistCategory', async: true })
@Injectable()
export class ExistCategoryRule implements ValidatorConstraintInterface {
  constructor(private categoriesService: CategoriesService) {}

  async validate(id: number) {
    try {
      await this.categoriesService.findOne(id);
      return true;
    } catch (e) {
      return false;
    }
  }

  defaultMessage(args: ValidationArguments) {
    return `category id does not exists`;
  }
}
