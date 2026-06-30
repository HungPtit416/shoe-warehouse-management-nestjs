import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  ValidationPipe,
  UseInterceptors,
  UploadedFiles,
  ParseFilePipe,
  FileTypeValidator,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { CoreController } from 'src/core/core.controller';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ProductImportDTO } from './dto/import-product.dto';
import { ProductExportDTO } from './dto/export-product.dto';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController extends CoreController {
  constructor(private productsService: ProductsService) {
    super();
  }

  @Get()
  async findAll(@Query() filterDto: FilterProductDto) {
    const data = await this.productsService.findAll(filterDto);
    return { data };
  }

  @Get('filters')
  async getFilterOptions() {
    return this.productsService.getFilterOptions();
  }

  @Get('variants/all')
  async findAllVariants() {
    const data = await this.productsService.findAllVariants();
    const totalVariants = data.length;
    return { data, totalVariants };
  }

  @Get('variants/:id')
  findOneVariant(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOneVariant(id);
  }

  @Get('sizes/all')
  getAllSizes() {
    return this.productsService.findAllSizes();
  }

  @Get('colors/all')
  getAllColors() {
    return this.productsService.findAllColors();
  }

  @Get('colors/:id')
  getColor(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.getColor(id);
  }

  @Get('sizes/:id')
  getSize(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.getSize(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Post()
  createProduct(@Body(ValidationPipe) createProductDto: CreateProductDto) {
    return this.productsService.createProduct(createProductDto);
  }

  @Post('variants')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async createVariant(
    @Body() createVariantDto: CreateVariantDto,
    @UploadedFiles(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: '.(png|jpeg|jpg)' })],
        fileIsRequired: false,
      }),
    )
    files?: Array<Express.Multer.File>,
  ) {
    return this.productsService.createVariant(createVariantDto, files);
  }

  @Patch(':id')
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.updateProduct(id, updateProductDto);
  }

  @Patch('variants/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
          //extname(): lấy đuôi file gốc
        },
      }),
    }),
  )
  async updateVariant(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateVariantDto: UpdateVariantDto,
    @UploadedFiles(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: '.(png|jpeg|jpg)' })],
        fileIsRequired: false,
      }),
    )
    files?: Array<Express.Multer.File>,
  ) {
    return this.productsService.updateVariant(id, updateVariantDto, files);
  }

  @Delete(':id')
  deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.deleteProduct(id);
  }

  @Delete('variants/:id')
  deleteVariant(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.deleteVariant(id);
  }

  @Post('sizes')
  createSize(@Body() createSizeDto: { size: string }) {
    return this.productsService.createSize(createSizeDto);
  }

  @Post('colors')
  createColor(@Body() createColorDto: { colorName: string }) {
    return this.productsService.createColor(createColorDto);
  }

  @Post('import')
  async importProduct(@Body(ValidationPipe) importData: ProductImportDTO) {
    return this.productsService.importProduct(importData);
  }

  @Post('export')
  async exportProduct(@Body(ValidationPipe) exportData: ProductExportDTO) {
    return this.productsService.exportProduct(exportData);
  }
}
