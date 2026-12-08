import { Controller, Post, Body, Put, Param, ParseIntPipe, Delete, Get } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('categories')
export class CategoriesController {

    constructor(private readonly categoryService: CategoriesService) { }

    @AllowAnonymous()
    @Post('create')
    create(@Body() dto: CreateCategoryDto) {
        return this.categoryService.create(dto);
    }

    @AllowAnonymous()
    @Get()
    findAll() {
        return this.categoryService.findAll();
    }


    @AllowAnonymous()
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.categoryService.findOne(id);
    }

    @AllowAnonymous()
    @Put(':id')
    update(
        @Param('id', ParseIntPipe)
        id: number,
        @Body()
        dto: UpdateCategoryDto,
    ) {
        return this.categoryService.update(
            id,
            dto,
        );
    }


    @AllowAnonymous()
    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe)
        id: number,
    ) {
        return this.categoryService.delete(id);
    }



}
