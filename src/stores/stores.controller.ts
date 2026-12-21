import { AssignCategoriesDto } from './dto/assign-categories.dto';
import { Controller, Post, Body, Req, Get, Query, Put, Param, ParseIntPipe } from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { UpdateStoreDto } from './dto/update-store.dto';

@Controller('stores')
export class StoresController {


    constructor(
        private readonly storesService: StoresService) { }


    @AllowAnonymous()
    @Post('create')
    create(@Body() dto: CreateStoreDto) { return this.storesService.create(dto) }



    @AllowAnonymous()
    @Get()
    findAll(@Query() query: any) {
        return this.storesService.findAll(query);
    }



    @AllowAnonymous()
    @Get(':slug')
    getStored(@Param('slug') slug: string) {
        return this.storesService.getStore(slug)
    }




    @AllowAnonymous()
    @Put('update/:id')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStoreDto) {
        return this.storesService.update(id, dto);
    }



    // Get Store Categories
    @AllowAnonymous()
    @Get(':id/categories')
    getCategories(@Param('id') id: string) {
        return this.storesService.getStoreCategories(+id);
    }

    // Assign categories to store
    @AllowAnonymous()
    @Post('assign-categories')
    assignCategories(@Body() dto: AssignCategoriesDto) {
        return this.storesService.assignCategoriesToStore(
            dto.storeId,
            dto.categoryIds,
        );
    }

    // Get Store That Belongs to Place 
    // @AllowAnonymous()
    // @Get('place/:placeId')
    // getStoresByPlace(
    //     @Param('placeId', ParseIntPipe) placeId: number,
    //     @Query() query: any,
    // ) {
    //     return this.storesService.getStoresByPlace(placeId, query);
    // }



    // Get stores by placeId and optional storeTypeId
    @AllowAnonymous()
    @Get('place/:placeId')
    getStoresByPlace(
        @Param('placeId', ParseIntPipe) placeId: number,
        @Query() query: any,
    ) {
        return this.storesService.getStoresByPlace(placeId, query);
    }
}
