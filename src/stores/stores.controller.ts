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

    // @AllowAnonymous()
    // @Get()
    // findAll(@Req() req: any,) {
    //      return {
    //     headers: req.headers,
    //     cookies: req.cookies,
    //     authorization: req.headers.authorization,
    //     user: req.user,
    // };
    // }


    @AllowAnonymous()
    @Put('update/:id')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStoreDto) {
        return this.storesService.update(id, dto);
    }




    @AllowAnonymous()
    @Get(':id/categories')
    getCategories(@Param('id') id: string) {
        return this.storesService.getStoreCategories(+id);
    }

   @AllowAnonymous()
   @Post('assign-categories')
    assignCategories(@Body() dto: AssignCategoriesDto) {
    return this.storesService.assignCategoriesToStore(
        dto.storeId,
        dto.categoryIds,
    );
}
}
