import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { HashService } from 'src/hash/hash.service';
import { USER_ROLES } from './const/users.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { usersControllerError } from './const/users.const';
import { UserFilterDto } from './dto/user-filter.dto';

@Injectable()
export class UsersService {
  defaultPassword = 'password1';

  constructor(
    private databaseService: DatabaseService,
    private hashService: HashService,
  ) {}

  async findAll(filterDto: UserFilterDto) {
    const { search = '', page = 1, limit = 10, sortBy, sortOrder } = filterDto;

    // Calculate skip for pagination
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalUsers = await this.databaseService.user.count({
      where: {
        OR: [{ email: { contains: search } }, { name: { contains: search } }],
        AND: [{ deletedAt: null }],
      },
    });

    const orderBy: any = {};
    if (sortBy && sortOrder) {
      orderBy[sortBy] = sortOrder;
    }

    // Get paginated data
    const data = await this.databaseService.user.findMany({
      where: {
        OR: [{ email: { contains: search } }, { name: { contains: search } }],
        AND: [{ deletedAt: null }],
      },
      skip,
      take: limit,
      orderBy: Object.keys(orderBy).length > 0 ? orderBy : undefined,
    });

    const totalPages = Math.ceil(totalUsers / limit);

    return {
      data,
      totalUsers,
      totalPages,
    };
  }

  async findOne(id: number) {
    const user = await this.databaseService.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException(usersControllerError.userNotFound);
    }

    const { password, ...rest } = user;
    return rest;
  }

  async findByEmail(email: string) {
    const user = await this.databaseService.user.findFirst({
      where: { email },
    });
    if (!user) {
      throw new NotFoundException(usersControllerError.userNotFound);
    }

    const { password, ...rest } = user;
    return rest;
  }

  async createUser(createUserDto: CreateUserDto) {
    const data = {
      ...createUserDto,
      role: createUserDto.role || USER_ROLES.STAFF, // Set default role to STAFF if not provided
      password: this.hashService.make(createUserDto.password),
    };

    if (data.role === USER_ROLES.SUPER_ADMIN) {
      throw new BadRequestException(usersControllerError.adminDefaultError);
    }

    await this.databaseService.user.create({ data });
    return true;
  }

  async updateUser(id: number, updateUserDto: UpdateUserDto) {
    if (updateUserDto.password) {
      updateUserDto.password = this.hashService.make(updateUserDto.password);
    }
    if (updateUserDto.role === USER_ROLES.SUPER_ADMIN) {
      throw new BadRequestException(usersControllerError.adminDefaultError);
    }
    const data = {
      ...updateUserDto,
    };
    await this.databaseService.user.update({ data, where: { id } });
    return true;
  }

  async resetPassword(id: number) {
    const user = await this.findOne(id);
    if (user.role === USER_ROLES.SUPER_ADMIN) {
      throw new BadRequestException(usersControllerError.adminDefaultError);
    }
    const defaultPassword = 'password1';
    const hashedPassword = this.hashService.make(defaultPassword);

    await this.databaseService.user.update({
      data: {
        password: hashedPassword,
      },
      where: { id },
    });

    return true;
  }

  async deleteUser(id: number) {
    const user = await this.findOne(id);
    if (user.role === USER_ROLES.SUPER_ADMIN) {
      throw new BadRequestException(usersControllerError.adminDefaultError);
    }

    await this.databaseService.user.update({
      data: { deletedAt: new Date() },
      where: { id },
    });
    return true;
  }
}
