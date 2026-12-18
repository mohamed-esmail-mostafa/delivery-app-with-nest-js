import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AttributesService } from './attributes.service';
import { UpdateAttributeDto } from './dto/update-attribute.dto';
import { CreateAttributeDto } from './dto/create-attribute.dto';

@Controller('attributes')
export class AttributesController {
    constructor(private readonly attributeService: AttributesService) { }


   @Get()
    findAll() {
        return this.attributeService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.attributeService.findOne(id);
    }

    @Post()
    create(@Body() dto: CreateAttributeDto) {
        return this.attributeService.create(dto);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateAttributeDto,
    ) {
        return this.attributeService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.attributeService.remove(id);
    }
}
