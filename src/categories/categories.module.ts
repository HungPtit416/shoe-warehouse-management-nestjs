import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { ExistCategoryRule } from './providers/exist-category.rule';
import { CategoryIdExistsPipe } from './providers/id-exists.pipe';

@Module({
  imports: [DatabaseModule],
  controllers: [CategoriesController],
  providers: [CategoriesService, ExistCategoryRule, CategoryIdExistsPipe],
  exports: [CategoriesService, ExistCategoryRule, CategoryIdExistsPipe],
})
export class CategoriesModule {}
