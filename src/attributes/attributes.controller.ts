import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AttributesService } from './attributes.service';
import { UpdateAttributeDto } from './dto/update-attribute.dto';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('attributes')
export class AttributesController {
    constructor(private readonly attributeService: AttributesService) { }

   @AllowAnonymous()
   @Get()
    findAll() {
        return this.attributeService.findAll();
    }

    @AllowAnonymous()
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.attributeService.findOne(id);
    }

    @AllowAnonymous()
    @Post()
    create(@Body() dto: CreateAttributeDto) {
        return this.attributeService.create(dto);
    }

    @AllowAnonymous()
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateAttributeDto,
    ) {
        return this.attributeService.update(id, dto);
    }

    @AllowAnonymous()
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.attributeService.remove(id);
    }
}
