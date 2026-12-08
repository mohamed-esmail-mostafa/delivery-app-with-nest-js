import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AssignCategoriesDto {
    @Type(() => Number)
    @IsInt()
    storeId!: number;

    @IsArray()
    @ArrayNotEmpty()
    @Type(() => Number)
    @IsInt({ each: true })
    categoryIds!: number[];
}