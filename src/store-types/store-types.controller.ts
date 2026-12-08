import { Controller, Get, Query, Param, Post, ParseIntPipe, Body, Put, Delete } from '@nestjs/common';
import { StoreTypesService } from './store-types.service';
import { CreateStoreTypeDto } from './dto/create-store-type.dto';
import { UpdateStoreTypeDto } from './dto/update-store-type.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('store-types')
export class StoreTypesController {

    constructor(private readonly service: StoreTypesService) { }
    @AllowAnonymous()
    @Post('create')
    create(@Body() dto: CreateStoreTypeDto) {
        return this.service.create(dto);
    }

    @AllowAnonymous()
    @Get()
    getAll() {
        return this.service.getAll();
    }

    @AllowAnonymous()
    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe)
        id: number,
    ) {
        return this.service.findOne(id);
    }

    @AllowAnonymous()
    @Put(':id')
    update(
        @Param('id', ParseIntPipe)
        id: number,
        @Body()
        dto: UpdateStoreTypeDto,

    ) {
        return this.service.update(id, dto);
    }

    @AllowAnonymous()
    @Delete(':id')
    delete(
        @Param('id', ParseIntPipe)
        id: number,
    ) {
        return this.service.delete(id);
    }



    // Get Place Store Types
    @AllowAnonymous()
    @Get('place/:placeId')
    getPlaceStoreTypes(@Param('placeId', ParseIntPipe) id: number) {
        return this.service.getPlaceStoreTypes(id);
    }









    // @Get('get-stores')
    // getStores(
    //     @Query('place_id') place_id: string,
    //     @Query('store_type_id') store_type_id: string,
    // ) {
    //     return this.service.getStores(
    //         Number(place_id),
    //         Number(store_type_id),
    //     );
    // }
















}
