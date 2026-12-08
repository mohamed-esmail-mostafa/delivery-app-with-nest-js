import { Type } from 'class-transformer';
import {
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    IsUrl,
} from 'class-validator';

export class CreateCategoryDto {
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    name!: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    description?: string;



    // @IsOptional()
    @Type(() => Number)
    @IsInt()
    storeTypeId!: number;

    @IsOptional()
    @IsUrl()
    image?: string;

    @IsOptional()
    image_id?: string;
    
}