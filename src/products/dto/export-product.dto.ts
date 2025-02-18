import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsOptional,
  Min,
} from 'class-validator';

export class ProductExportDTO {
  @IsNotEmpty()
  variantId: number;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  exportPrice: number;

  @IsString()
  customer: string;

  @IsOptional()
  @IsString()
  note?: string;
}
