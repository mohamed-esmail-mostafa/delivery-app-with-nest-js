
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AttributeValueDto {
  @IsString()
  value: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}

export class ProductAttributeDto {
  @IsInt()
  @Min(1)
  attributeId: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AttributeValueDto)
  values: AttributeValueDto[];
}
