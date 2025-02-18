import { SetMetadata } from '@nestjs/common';
import { USER_ROLES } from '../const/users.enum';

export const USER_ROLES_KEY = 'USER_ROLES_KEY';
export const Roles = (...roles: USER_ROLES[]) =>
  SetMetadata(USER_ROLES_KEY, roles);
