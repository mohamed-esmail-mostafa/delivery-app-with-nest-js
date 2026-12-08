import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePlaceDto } from './dto/create-place.dto';
import { UpdatePlaceDto } from './dto/update-place.dto';
import { generateSlug } from 'src/lib/slug';


@Injectable()
export class PlacesService {
    constructor(private prisma: PrismaService) { }

    // Create Place
    async create(dto: CreatePlaceDto) {
        const place = await this.prisma.place.create({
            data: {
                name: dto.name,
                slug:generateSlug(dto.name),
                latitude: dto.latitude,
                longitude: dto.longitude,


                storeTypes: {
                    create: dto.store_type_ids.map((id) => ({
                        storeType: { connect: { id } },
                    })),
                },
            },
        });

        return { success: true, data: place };
    }


    async update(id: number, dto: UpdatePlaceDto) {
        const place = await this.prisma.place.findUnique({ where: { id } });
        if (!place) throw new NotFoundException('Place not found');
        const data: any = {
            name: dto.name ?? place.name,
            latitude: dto.latitude ?? place.latitude,
            longitude: dto.longitude ?? place.longitude,
        };



        const updated = await this.prisma.place.update({
            where: { id },
            data,
        });

        return {
            success: true,
            data: updated
        };
    }


    async findAll() {
        const places = await this.prisma.place.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return {
            success: true,
            data: places,
        };
    }


    async findOne(id: number) {
        const place = await this.prisma.place.findUnique({
            where: { id },
        });

        if (!place) throw new NotFoundException('Place not found');

        return { success: true, data: place };
    }
}
