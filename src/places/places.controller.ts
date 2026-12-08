import { Controller, Post, Body, Put, Param, ParseIntPipe, Get } from '@nestjs/common';
import { CreatePlaceDto } from './dto/create-place.dto';
import { PlacesService } from './places.service';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { UpdatePlaceDto } from './dto/update-place.dto';

@Controller('places')
export class PlacesController {
  constructor(private service: PlacesService) { }

  @AllowAnonymous()
  @Post('create')
  create(@Body() dto: CreatePlaceDto) {
    return this.service.create(dto);
  }

  @AllowAnonymous()
  @Put('update/:id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlaceDto,
  ) {
    return this.service.update(id, dto);
  }


  @AllowAnonymous()
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @AllowAnonymous()
  @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.service.findOne(id);
    }
}
