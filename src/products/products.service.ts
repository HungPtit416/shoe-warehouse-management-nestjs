import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateProductDto } from './dto/create-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import * as fs from 'fs';
import * as path from 'path';
import * as QRCode from 'qrcode';
import { ProductImportDTO } from './dto/import-product.dto';
import { ProductExportDTO } from './dto/export-product.dto';
import { StorageService } from 'src/storage/storage.service';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class ProductsService {
  constructor(
    private databaseService: DatabaseService,
    private storageService: StorageService,
    private mailService: MailService,
  ) {}

  //   async findAll(filter: string) {
  //     return this.databaseService.product.findMany({
  //       where: {
  //         OR: [{ name: { contains: filter } }],
  //         AND: [{ deletedAt: null }],
  //       },
  //       include: {
  //         category: true,
  //         variants: {
  //           include: {
  //             size: true,
  //             color: true,
  //           },
  //         },
  //       },
  //     });
  //   }

  //

  // async findAll(filter: string) {
  //   const products = await this.databaseService.product.findMany({
  //     where: {
  //       OR: [{ name: { contains: filter } }],
  //       AND: [{ deletedAt: null }],
  //     },
  //     select: {
  //       id: true,
  //       name: true,
  //       brand: true,
  //       basePrice: true,
  //       category: {
  //         select: {
  //           name: true,
  //         },
  //       },
  //       variants: {
  //         where: {
  //           deletedAt: null  // Thêm điều kiện này
  //         },
  //         select: {
  //           price: true,
  //           stock: true,
  //           size: {
  //             select: {
  //               size: true,
  //             },
  //           },
  //           color: {
  //             select: {
  //               colorName: true,
  //             },
  //           },
  //         },
  //       },
  //     },
  //   });

  //   return products;
  // }

  async findAll(filterDto: FilterProductDto) {
    const {
      categoryId,
      sizeId,
      colorId,
      search = '',
      page = 1,
      limit = 5,
      sortBy,
      sortOrder,
    } = filterDto;
    const where: any = {};

    // Calculate skip for pagination
    const skip = (page - 1) * limit;

    // Add search condition if provided
    if (search) {
      where.OR = [{ name: { contains: search } }];
    }

    // Add category filter if provided
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const orderBy: any = {};
    if (sortBy && sortOrder) {
      orderBy[sortBy] = sortOrder;
    }

    // Get total count for pagination
    const totalProducts = await this.databaseService.product.count({
      where,
    });

    // Get paginated data
    const products = await this.databaseService.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: Object.keys(orderBy).length > 0 ? orderBy : undefined,
      select: {
        id: true,
        name: true,
        brand: true,
        basePrice: true,
        updatedAt: true,
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        variants: {
          where: {
            AND: [
              sizeId ? { sizeId: sizeId } : {},
              colorId ? { colorId: colorId } : {},
            ],
          },
          select: {
            id: true,
            price: true,
            stock: true,
            images: {
              select: {
                id: true,
                url: true,
              },
            },
            size: {
              select: {
                id: true,
                size: true,
              },
            },
            color: {
              select: {
                id: true,
                colorName: true,
              },
            },
          },
        },
      },
    });

    // Filter products with no variants if size or color filters are applied
    let filteredProducts = products;
    if (sizeId || colorId) {
      filteredProducts = products.filter(
        (product) => product.variants.length > 0,
      );
    }

    const totalPages = Math.ceil(totalProducts / limit);

    return {
      data: filteredProducts,
      totalProducts,
      totalPages,
      currentPage: page,
      limit,
    };
  }

  async findAllVariants() {
    const where: any = {};
    return this.databaseService.productVariant.findMany({
      where,
      select: {
        id: true,
        price: true,
        stock: true,
        images: {
          select: {
            id: true,
            url: true,
          },
        },
        updatedAt: true,
        product: {
          select: {
            id: true,
            name: true,
          },
        },
        size: {
          select: {
            id: true,
            size: true,
          },
        },
        color: {
          select: {
            id: true,
            colorName: true,
          },
        },
      },
    });
  }

  async getFilterOptions() {
    const categories = await this.databaseService.category.findMany({
      select: { id: true, name: true },
    });

    const sizes = await this.databaseService.productSize.findMany({
      select: { id: true, size: true },
    });

    const colors = await this.databaseService.productColor.findMany({
      select: { id: true, colorName: true },
    });

    return {
      categories,
      sizes,
      colors,
    };
  }

  async findOne(id: number) {
    const product = await this.databaseService.product.findFirst({
      where: { id },
      include: {
        category: true,
        variants: {
          include: {
            size: true,
            color: true,
            images: true,
          },
        },
      },
    });
    if (product) return product;
    throw new NotFoundException();
  }

  async findOneVariant(id: number) {
    const variant = await this.databaseService.productVariant.findFirst({
      where: { id },
      include: { images: true },
    });
    if (variant) return variant;
    throw new NotFoundException();
  }

  async createProduct(createProductDto: CreateProductDto) {
    const product = await this.databaseService.product.create({
      data: {
        name: createProductDto.name,
        description: createProductDto.description,
        basePrice: createProductDto.basePrice,
        brand: createProductDto.brand,
        category: {
          connect: {
            id: createProductDto.categoryId,
          },
        },
      },
    });
    return product;
  }

  // async createVariant(createVariantDto: CreateVariantDto) {
  //   const variant = await this.databaseService.productVariant.create({
  //     data: {
  //       stock: createVariantDto.stock,
  //       price: createVariantDto.price,
  //       image: createVariantDto.image,
  //       product: {
  //         connect: {
  //           id: createVariantDto.productId,
  //         },
  //       },
  //       size: {
  //         connect: {
  //           id: createVariantDto.sizeId,
  //         },
  //       },
  //       color: {
  //         connect: {
  //           id: createVariantDto.colorId,
  //         },
  //       },
  //     },
  //   });
  //   return variant;
  // }

  async createVariant(
    createVariantDto: CreateVariantDto,
    files?: Array<Express.Multer.File>,
  ) {
    // Lấy thông tin product để check basePrice
    const product = await this.databaseService.product.findUnique({
      where: {
        id: createVariantDto.productId,
      },
      select: {
        basePrice: true,
      },
    });

    if (!product) {
      throw new BadRequestException('Product not found');
    }

    // Sử dụng price từ DTO nếu có, không thì dùng basePrice
    const finalPrice = createVariantDto.price ?? product.basePrice;

    let uploadedUrls: string[] = [];
    if (files && files.length > 0) {
      uploadedUrls = await this.storageService.uploadMultipleFiles(files);
    }

    const variant = await this.databaseService.productVariant.create({
      data: {
        stock: createVariantDto.stock,
        price: finalPrice,
        product: {
          connect: {
            id: createVariantDto.productId,
          },
        },
        size: {
          connect: {
            id: createVariantDto.sizeId,
          },
        },
        color: {
          connect: {
            id: createVariantDto.colorId,
          },
        },
        images: {
          create: uploadedUrls.map((url) => ({ url })),
        },
      },
    });
    return variant;
  }

  async updateProduct(id: number, updateProductDto: UpdateProductDto) {
    await this.findOne(id);
    const data = { ...updateProductDto };
    await this.databaseService.product.update({ data, where: { id } });
    return true;
  }

  async updateVariant(
    id: number,
    updateVariantDto: UpdateVariantDto,
    files?: Array<Express.Multer.File>,
  ) {
    // Lấy variant hiện tại để check và xóa ảnh cũ nếu cần
    const currentVariant = await this.findOneVariant(id);
    if (!currentVariant) {
      throw new NotFoundException(`Variant with ID ${id} not found`);
    }

    // Chuẩn bị data để update
    const updateData = { ...updateVariantDto };

    // Nếu có file mới upload
    if (files && files.length > 0) {
      // Xóa file ảnh cũ nếu là local file
      if (currentVariant.images && currentVariant.images.length > 0) {
        for (const img of currentVariant.images) {
          if (img.url.startsWith('/uploads/')) {
            const oldImagePath = path.join(
              process.cwd(),
              img.url.replace('/uploads/', 'uploads/'),
            );
            if (fs.existsSync(oldImagePath)) {
              fs.unlinkSync(oldImagePath);
            }
          }
          // Note: ideally we should delete old S3 files here too
        }
      }
      
      await this.databaseService.productVariantImage.deleteMany({
        where: { variantId: id },
      });

      const uploadedUrls = await this.storageService.uploadMultipleFiles(files);

      const updatedVariant = await this.databaseService.productVariant.update({
        where: { id },
        data: {
          ...updateData,
          images: {
            create: uploadedUrls.map((url) => ({ url })),
          },
        },
      });
      return updatedVariant;
    } 
    
    // Nếu không có file mới upload, chỉ update data
    const updatedVariant = await this.databaseService.productVariant.update({
      where: { id },
      data: updateData,
    });

    return updatedVariant;
  }

  // async deleteProduct(id: number) {
  //   await this.findOne(id);
  //   await this.databaseService.product.update({
  //     data: { deletedAt: new Date() },
  //     where: { id },
  //   });

  //   await this.databaseService.productVariant.updateMany({
  //     data: { deletedAt: new Date() },
  //     where: { productId: id },
  //   });
  //   return true;
  // }

  async deleteProduct(id: number) {
    // Kiểm tra product tồn tại
    await this.findOne(id);

    // Lấy tất cả variants của product để có thông tin về ảnh
    const variants = await this.databaseService.productVariant.findMany({
      where: {
        productId: id,
      },
      include: { images: true }
    });

    // Xóa các file ảnh của variants
    for (const variant of variants) {
      if (variant.images) {
        for (const img of variant.images) {
          try {
            if (img.url.startsWith('/uploads/')) {
              const imagePath = path.join(
                process.cwd(),
                img.url.replace('/uploads/', 'uploads/'),
              );

              if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
              }
            }
          } catch (error) {
            console.error(
              `Error deleting image for variant ${variant.id}:`,
              error,
            );
          }
        }
      }
    }

    await this.databaseService.$transaction(async (tx) => {
      // First delete all stock transactions for the variants
      await tx.stockTransaction.deleteMany({
        where: {
          variantId: {
            in: variants.map((v) => v.id),
          },
          // Sử dụng in operator để xóa nhiều records cùng lúc
        },
      });

      // Delete image records
      await tx.productVariantImage.deleteMany({
        where: {
          variantId: {
            in: variants.map((v) => v.id),
          },
        },
      });

      // Then delete all variants
      await tx.productVariant.deleteMany({
        where: { productId: id },
      });

      // Finally delete the product
      await tx.product.delete({
        where: { id },
      });
    });

    return true;
  }

  async deleteVariant(id: number) {
    // Lấy thông tin variant hiện tại để có đường dẫn ảnh
    const variant = await this.findOneVariant(id);

    // Xóa file ảnh nếu tồn tại
    if (variant.images) {
      for (const img of variant.images) {
        try {
          if (img.url.startsWith('/uploads/')) {
            const imagePath = path.join(
              process.cwd(),
              img.url.replace('/uploads/', 'uploads/'),
            );

            if (fs.existsSync(imagePath)) {
              fs.unlinkSync(imagePath);
            }
          }
        } catch (error) {
          console.error('Error deleting image file:', error);
        }
      }
    }

    await this.databaseService.$transaction(async (tx) => {
      // First delete related stock transactions
      await tx.stockTransaction.deleteMany({
        where: { variantId: id },
      });

      // Delete images records
      await tx.productVariantImage.deleteMany({
        where: { variantId: id },
      });

      // Then delete the variant
      await tx.productVariant.delete({
        where: { id },
      });
    });

    return true;
  }

  async createSize(createSizeDto: { size: string }) {
    return this.databaseService.productSize.create({
      data: createSizeDto,
    });
  }

  async createColor(createColorDto: { colorName: string }) {
    return this.databaseService.productColor.create({
      data: createColorDto,
    });
  }

  async findAllSizes() {
    return this.databaseService.productSize.findMany();
  }

  async findAllColors() {
    return this.databaseService.productColor.findMany();
  }

  async getSize(id: number) {
    return this.databaseService.productSize.findUnique({
      where: {
        id: id,
      },
    });
  }

  async getColor(id: number) {
    return this.databaseService.productColor.findUnique({
      where: {
        id: id,
      },
    });
  }

  async importProduct(importData: ProductImportDTO) {
    try {
      const variant = await this.databaseService.productVariant.findUnique({
        where: { id: importData.variantId },
        include: {
          product: true,
          size: true,
          color: true,
        },
      });

      if (!variant) {
        throw new BadRequestException('Product variant not found');
      }

      const totalAmount = importData.quantity * importData.importPrice;
      const qrCodeDataUrl = await this.generateQRCode(`${totalAmount}`);

      // Tạo transaction để đảm bảo tính nhất quán của dữ liệu
      const result = await this.databaseService.$transaction(async (prisma) => {
        // Cập nhật số lượng trong kho của variant
        const updatedVariant = await prisma.productVariant.update({
          where: { id: importData.variantId },
          data: {
            stock: { increment: importData.quantity },
          },
          include: {
            product: true,
            size: true,
            color: true,
          },
        });

        // Tạo bản ghi nhập kho
        const importBill = await prisma.stockTransaction.create({
          data: {
            type: 'IMPORT',
            variantId: importData.variantId,
            quantity: importData.quantity,
            price: importData.importPrice,
            totalAmount: totalAmount,
            supplier: importData.supplier,
            note: importData.note,
            status: 'COMPLETED',
          },
        });

        return {
          updatedVariant,
          importBill,
        };
      });

      // Tạo hóa đơn nhập kho
      const invoice = this.generateImportInvoice(
        result.importBill,
        result.updatedVariant,
      );

      return {
        success: true,
        message: 'Import successful',
        data: result,
        invoice,
        qrCode: qrCodeDataUrl,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  private generateImportInvoice(importBill: any, variant: any) {
    return {
      title: 'PHIẾU NHẬP KHO',
      billNumber: `NK${importBill.id.toString().padStart(6, '0')}`,
      date: new Date().toLocaleDateString('vi-VN'),
      supplier: importBill.supplier,
      productDetails: {
        name: variant.product.name,
        brand: variant.product.brand,
        size: variant.size.size,
        color: variant.color.colorName,
        quantity: importBill.quantity,
        price: importBill.price,
        total: importBill.totalAmount,
      },
      note: importBill.note,
      status: importBill.status,
    };
  }

  async exportProduct(exportData: ProductExportDTO, userEmail?: string) {
    try {
      // Kiểm tra variant tồn tại và số lượng
      const variant = await this.databaseService.productVariant.findUnique({
        where: { id: exportData.variantId },
        include: {
          product: true,
          size: true,
          color: true,
        },
      });

      if (!variant) {
        throw new BadRequestException('Product variant not found');
      }

      if (variant.stock < exportData.quantity) {
        throw new BadRequestException('Insufficient stock');
      }

      const totalAmount = exportData.quantity * exportData.exportPrice;
      const qrCodeDataUrl = await this.generateQRCode(`${totalAmount}`);

      // Tạo transaction để đảm bảo tính nhất quán của dữ liệu
      const result = await this.databaseService.$transaction(async (prisma) => {
        // Cập nhật số lượng trong kho của variant
        const updatedVariant = await prisma.productVariant.update({
          where: { id: exportData.variantId },
          data: {
            stock: { decrement: exportData.quantity },
          },
          include: {
            product: true,
            size: true,
            color: true,
          },
        });

        // Tạo bản ghi xuất kho
        const exportBill = await prisma.stockTransaction.create({
          data: {
            type: 'EXPORT',
            variantId: exportData.variantId,
            quantity: exportData.quantity,
            price: exportData.exportPrice,
            totalAmount: totalAmount,
            customer: exportData.customer,
            note: exportData.note,
            status: 'COMPLETED',
          },
        });

        return {
          updatedVariant,
          exportBill,
        };
      });
      const invoice = this.generateExportInvoice(
        result.exportBill,
        result.updatedVariant,
      );

      // Gửi email
      if (userEmail) {
        const emailHtml = `
          <h2>PHIẾU XUẤT KHO</h2>
          <p><strong>Mã phiếu:</strong> ${invoice.billNumber}</p>
          <p><strong>Ngày xuất:</strong> ${invoice.date}</p>
          <p><strong>Khách hàng:</strong> ${invoice.customer}</p>
          <br/>
          <h3>Chi tiết sản phẩm</h3>
          <ul>
            <li><strong>Tên:</strong> ${invoice.productDetails.name}</li>
            <li><strong>Thương hiệu:</strong> ${invoice.productDetails.brand}</li>
            <li><strong>Màu sắc/Size:</strong> ${invoice.productDetails.color} / ${invoice.productDetails.size}</li>
            <li><strong>Số lượng:</strong> ${invoice.productDetails.quantity}</li>
            <li><strong>Đơn giá:</strong> ${invoice.productDetails.price} VNĐ</li>
            <li><strong>Thành tiền:</strong> ${invoice.productDetails.total} VNĐ</li>
          </ul>
          <p><strong>Ghi chú:</strong> ${invoice.note || 'Không có'}</p>
          <br/>
          <p>Vui lòng xem mã QR code đính kèm phía dưới để thanh toán.</p>
          <img src="cid:qrcode" alt="QR Code" />
        `;

        const attachments = [
          {
            filename: 'qrcode.png',
            content: qrCodeDataUrl.split('base64,')[1],
            encoding: 'base64',
            cid: 'qrcode',
          }
        ];

        await this.mailService.sendEmail(
          userEmail,
          `Thông báo xuất kho: ${invoice.billNumber}`,
          `Phiếu xuất kho ${invoice.billNumber} đã được tạo thành công.`,
          emailHtml,
          attachments
        );
      }

      return {
        success: true,
        message: 'Export successful',
        data: result,
        invoice,
        qrCode: qrCodeDataUrl,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  private generateExportInvoice(exportBill: any, variant: any) {
    return {
      title: 'PHIẾU XUẤT KHO',
      billNumber: `XK${exportBill.id.toString().padStart(6, '0')}`,
      date: new Date().toLocaleDateString('vi-VN'),
      customer: exportBill.customer,
      productDetails: {
        name: variant.product.name,
        brand: variant.product.brand,
        size: variant.size.size,
        color: variant.color.colorName,
        quantity: exportBill.quantity,
        price: exportBill.price,
        total: exportBill.totalAmount,
      },
      note: exportBill.note,
      status: exportBill.status,
    };
  }

  async generateQRCode(data: string): Promise<string> {
    try {
      return await QRCode.toDataURL(data);
    } catch (error) {
      throw new Error(`Lỗi khi tạo QR code: ${error.message}`);
    }
  }
}
