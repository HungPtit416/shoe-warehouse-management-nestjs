import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import * as fs from 'fs';
import * as path from 'path';
import { categoriesError } from './const/categories.const';
import { CategoryFilterDto } from './dto/category-filter.dto';
@Injectable()
export class CategoriesService {
  constructor(private databaseService: DatabaseService) {}

  async findAll(filterDto: CategoryFilterDto) {
    const { search = '', page = 1, limit = 10 } = filterDto;

    // Calculate skip for pagination
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalCategories = await this.databaseService.category.count({
      where: {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      },
    });

    // Get paginated data
    const data = await this.databaseService.category.findMany({
      where: {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(totalCategories / limit);

    return {
      data,
      totalCategories,
      totalPages,
    };
  }

  async findOne(id: number) {
    const category = await this.databaseService.category.findFirst({
      where: { id },
    });
    if (category) return category;
    throw new NotFoundException(categoriesError.categoryNotFound);
  }

  async createCategory(createCategoryDto: CreateCategoryDto) {
    const data = { ...createCategoryDto };
    await this.databaseService.category.create({ data });
    return true;
  }

  async updateCategory(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);
    const data = { ...updateCategoryDto };
    await this.databaseService.category.update({ data, where: { id } });
    return true;
  }

  async deleteCategory(id: number) {
    await this.findOne(id);

    // First get all products and their variants to identify images to delete
    const products = await this.databaseService.product.findMany({
      where: { categoryId: id },
      include: {
        variants: {
          include: { images: true },
        },
      },
    });

    // Delete image files
    for (const product of products) {
      for (const variant of product.variants) {
        if (variant.images) {
          for (const img of variant.images) {
            try {
              const imagePath = path.join(
                process.cwd(),
                img.url.replace('/uploads/', 'uploads/'),
              );

              if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
              }
            } catch (error) {
              console.error(categoriesError.deleteImageError);
            }
          }
        }
      }
    }

    // Database operations in transaction
    await this.databaseService.$transaction(async (tx) => {
      // First delete all stock transactions
      await tx.stockTransaction.deleteMany({
        where: {
          variantId: {
            in: products.flatMap((p) => p.variants.map((v) => v.id)),
          },
        },
      });

      // Delete images
      await tx.productVariantImage.deleteMany({
        where: {
          variantId: {
            in: products.flatMap((p) => p.variants.map((v) => v.id)),
          },
        },
      });

      // Then delete all variants
      await tx.productVariant.deleteMany({
        where: {
          productId: {
            in: products.map((p) => p.id),
          },
        },
      });

      // Now delete all products
      await tx.product.deleteMany({
        where: { categoryId: id },
      });

      // Finally delete the category
      await tx.category.delete({
        where: { id },
      });
    });

    return true;
  }
}
