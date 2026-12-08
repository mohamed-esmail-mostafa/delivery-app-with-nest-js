import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateAreaDto {

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  area_code?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsInt()
  placeId?: number;
}