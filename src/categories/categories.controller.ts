import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Query,
  ValidationPipe,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CoreController } from 'src/core/core.controller';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoriesService } from './categories.service';
import { CategoryIdExistsPipe } from './providers/id-exists.pipe';
import { CategoryFilterDto } from './dto/category-filter.dto';

@ApiTags('Categories')
@ApiBearerAuth()
@Controller('categories')
export class CategoriesController extends CoreController {
  constructor(private categoriesService: CategoriesService) {
    super();
  }

  @Get()
  async findAll(@Query() filterDto: CategoryFilterDto) {
    const { data, totalCategories, totalPages } =
      await this.categoriesService.findAll(filterDto);

    return {
      data,
      metadata: {
        totalCategories,
        totalPages,
        currentPage: filterDto.page || 1,
        limit: filterDto.limit || 10,
      },
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  @Post()
  createCategory(@Body(ValidationPipe) createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.createCategory(createCategoryDto);
  }

  @Patch(':id')
  updateCategory(
    @Param('id', ParseIntPipe, CategoryIdExistsPipe) id: number,
    @Body(ValidationPipe) updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.updateCategory(id, updateCategoryDto);
  }

  @Delete(':id')
  deleteCategory(@Param('id', ParseIntPipe, CategoryIdExistsPipe) id: number) {
    return this.categoriesService.deleteCategory(id);
  }
}
