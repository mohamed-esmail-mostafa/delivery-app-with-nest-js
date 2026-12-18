import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAttributeDto } from './dto/create-attribute.dto';
import { generateSlug } from 'src/lib/slug';
import { UpdateAttributeDto } from './dto/update-attribute.dto';


@Injectable()
export class AttributesService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll() {
        return this.prisma.attribute.findMany();
    }

    async create(dto: CreateAttributeDto) {
        return await this.prisma.attribute.create({
            data: {
                name: dto.name,
                slug: generateSlug(dto.name)
            },
        });
    }

    async findOne(id: number) {
        const attribute = await this.prisma.attribute.findUnique({
            where: { id },
        });

        if (!attribute) {
            throw new NotFoundException('Attribute not found');
        }

        return attribute;
    }


    async update(id: number, dto: UpdateAttributeDto) {
        await this.findOne(id);

        return await this.prisma.attribute.update({
                where: { id },
                data: dto,
            });
    }

     async remove(id: number) {
        await this.findOne(id);

        return await this.prisma.attribute.delete({
                where: { id },
            });
    }
}
