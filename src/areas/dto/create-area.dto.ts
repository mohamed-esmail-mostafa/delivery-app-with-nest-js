import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateAreaDto {

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  area_code?: string;

 
  @IsOptional()
  @IsNumber()
  price: number;

  @IsInt()
  placeId!: number;
}