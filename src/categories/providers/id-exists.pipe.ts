import { PipeTransform, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class CategoryIdExistsPipe implements PipeTransform {
  constructor(private databaseService: DatabaseService) {}

  async transform(id: number) {
    const output = await this.databaseService.category.findFirst({
      where: { id },
    });

    if (output) return id;
    throw new NotFoundException();
  }
}
