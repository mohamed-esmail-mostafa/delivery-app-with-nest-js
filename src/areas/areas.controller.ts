import { Controller, Post, Body, Put, Param, ParseIntPipe, Delete, Get, Query } from '@nestjs/common';
import { CreateAreaDto } from './dto/create-area.dto';
import { AreasService } from './areas.service';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { UpdateAreaDto } from './dto/update-area.dto';

@Controller('areas')
export class AreasController {
    constructor(private readonly areasService: AreasService) { }
    // create
    @AllowAnonymous()
    @Post('create')
    create(@Body() dto: CreateAreaDto) {
        return this.areasService.create(dto);
    }

    // update 
    @AllowAnonymous()
    @Put(':id')
    update(
        @Param('id', ParseIntPipe)
        id: number,

        @Body()
        dto: UpdateAreaDto,
    ) {
        return this.areasService.update(id, dto);
    }

    @AllowAnonymous()
    @Delete(':id')
    remove(
        @Param('id', ParseIntPipe)
        id: number,
    ) {
        return this.areasService.delete(id);
    }
    @AllowAnonymous()
    @Get()
    findAll(
        @Query('search') search?: string,
        @Query('place_id') place_id?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.areasService.findAll(
            search,
            place_id ? Number(place_id) : undefined,
            page ? Number(page) : 1,
            limit ? Number(limit) : 10,
        );
    }


    @AllowAnonymous()
    @Get('place/:slug')
    getAreasByPlace(@Param('slug')
        slug: string){
        return this.areasService.getAreasByPlace(slug)
    }
}
