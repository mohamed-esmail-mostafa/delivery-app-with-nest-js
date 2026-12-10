import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateStoreTypeDto } from './dto/create-store-type.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateStoreTypeDto } from './dto/update-store-type.dto';
import { generateSlug } from 'src/lib/slug';


@Injectable()
export class StoreTypesService {
    constructor(private prisma: PrismaService) { }


    // Create
    async create(dto: CreateStoreTypeDto) {
        const storeType =
            await this.prisma.storeType.create({
                data: {
                    name_en: dto.name_en,
                    name_ar: dto.name_ar,
                    slug:generateSlug(dto.name_ar),
                    description: dto.description,
                    image: dto.image,
                    image_id: dto.image_id,
                },
            });

        return {
            success: true,
            data: storeType,
        };
    }
    //  Get A;;
    async getAll() {
        const storeTypes = await this.prisma.storeType.findMany({});
        return {
            success: true,
            data: storeTypes
        };
    }

    // find One
    async findOne(id: number) {
        const storeType = await this.prisma.storeType.findUnique({
            where: {
                id: id
            }
        });

        if (!storeType) {
            throw new NotFoundException('Store type not found');
        }

        return {
            success: true,
            data: storeType,
        };
    }


    // update
    async update(id: number, dto: UpdateStoreTypeDto) {
        const storeType =
            await this.prisma.storeType.findUnique({
                where: { id },
            });

        if (!storeType) {
            throw new NotFoundException(
                'Store type not found',
            );
        }



        const updated =
            await this.prisma.storeType.update({
                where: { id },
                data: {
                    name_en: dto.name_en ?? storeType.name_en,
                    name_ar: dto.name_ar ?? storeType.name_ar,
                    description: dto.description ?? storeType.description,
                    image: dto.image,
                    image_id: dto.image_id,
                },
            });

        return {
            success: true,
            data: updated,
        };
    }

    // Delete
    async delete(id: number) {
        const storeType = await this.prisma.storeType.findUnique({ where: { id } });

        if (!storeType) { throw new NotFoundException('Store type not found') }

        // const storesCount =
        //     await this.prisma.store.count({
        //         where: {
        //             store_type_id: id,
        //         },
        //     });

        // if (storesCount > 0) {
        //     throw new BadRequestException(
        //         `Cannot delete store type. ${storesCount} store(s) are using this type.`,
        //     );
        // }

        // if (storeType.image_id) {
        //     await this.cloudinary.deleteImage(
        //         storeType.image_id,
        //     );
        // }

        await this.prisma.storeType.delete({
            where: { id },
        });

        return {
            success: true,
        };
    }




    // Get Place Store Type
    async getPlaceStoreTypes(placeId: number) {

        const storeTypes = await this.prisma.storeType.findMany({
            where: {
                places: {
                    some: { placeId: placeId },
                },
            },
        });

        return {
            success: true,
            data: storeTypes,
        }
    }
}
