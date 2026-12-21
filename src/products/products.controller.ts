import { Controller, Post, Body, Get, Param, ParseIntPipe, Patch, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { BulkCreateProductsDto } from './dto/bulk-create-products.dto';

@Controller('products')
export class ProductsController {
    constructor(private readonly productService: ProductsService) { }


    @AllowAnonymous()
    @Post()
    create(@Body() dto: CreateProductDto) {
        return this.productService.create(dto);
    }


     @Post('bulk')
  bulkCreate(@Body() dto: BulkCreateProductsDto) {
    return this.productService.bulkCreate(dto.products);
  }


    @AllowAnonymous()
    @Get(':slug')
    findOne(@Param('slug') slug: string) {
        return this.productService.findOne(slug);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateProductDto,
    ) {
        return this.productService.update(id, dto);
    }


    @Get()
    findAll(@Query() query: PaginationQueryDto) {
        return this.productService.findAll(query);
    }


    @Patch(':id/toggle-active')
    toggleActive(@Param('id', ParseIntPipe) id: number) {
        return this.productService.toggleActive(id);
    }

    @Patch(':id/toggle-featured')
    toggleFeatured(@Param('id', ParseIntPipe) id: number) {
        return this.productService.toggleFeatured(id);
    }

    @Patch(':id/toggle-available')
    toggleAvailable(@Param('id', ParseIntPipe) id: number) {
        return this.productService.toggleAvailable(id);
    }


    @Get('store/:storeId')
    findByStore(
        @Param('storeId', ParseIntPipe) storeId: number,
        @Query() query: PaginationQueryDto,
    ) {
        return this.productService.findByStore(storeId, query);
    }




    // Get products by placeId with optional storeTypeId
    @AllowAnonymous()
    @Get('place/:placeId')
    findByPlace(
        @Param('placeId', ParseIntPipe) placeId: number,
        @Query() query: PaginationQueryDto,
        @Query('storeTypeId') storeTypeId?: string,
    ) {
        return this.productService.findByPlace(
            placeId,
            query,
            storeTypeId ? Number(storeTypeId) : undefined,
        );
    }
}
