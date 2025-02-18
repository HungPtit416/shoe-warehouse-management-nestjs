import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsOptional,
  Min,
} from 'class-validator';

export class ProductImportDTO {
  @IsNotEmpty()
  variantId: number;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  importPrice: number;

  @IsString()
  supplier: string;

  @IsOptional()
  @IsString()
  note?: string;
}
