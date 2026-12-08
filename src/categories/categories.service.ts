import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { generateSlug } from 'src/lib/slug';

@Injectable()
export class CategoriesService {

    constructor(private prisma: PrismaService,private cloudinary: CloudinaryService) { }


    async findAll() {
        const categories =
            await this.prisma.category.findMany({
                orderBy: {
                    createdAt: 'desc',
                },
            });

        return {
            success: true,
            data: categories,
        };
    }


    async findOne(id: number) {
        const category =
            await this.prisma.category.findUnique({
                where: { id },
            });

        if (!category) {
            throw new NotFoundException(
                'Category not found',
            );
        }

        return {
            success: true,
            data: category,
        };
    }

    async create(
        dto: CreateCategoryDto) {
        const storeType =
            await this.prisma.storeType.findUnique({
                where: {
                    id: dto.storeTypeId,
                },
            });

        if (!storeType) {
            throw new NotFoundException(
                'Store type not found',
            );
        }

        const existingCategory =
            await this.prisma.category.findFirst({
                where: {
                    name: dto.name,
                    storeTypeId: dto.storeTypeId,
                },
            });

        if (existingCategory) {
            throw new ConflictException(
                'Category already exists for this store type',
            );
        }

       

        const category =
            await this.prisma.category.create({
                data: {
                    name: dto.name,
                    slug:generateSlug(dto.name),
                    description: dto.description,
                    storeTypeId: dto.storeTypeId,
                    image: dto.image,
                    image_id: dto.image_id,
                },
            });

        return {
            success: true,
            data: category,
        };
    }

    async update(
        id: number,
        dto: UpdateCategoryDto,
        
    ) {
        const category =
            await this.prisma.category.findUnique({
                where: { id },
            });

        if (!category) {
            throw new NotFoundException(
                'Category not found',
            );
        }

        if (dto.store_type_id) {
            const storeType =
                await this.prisma.storeType.findUnique({
                    where: {
                        id: dto.store_type_id,
                    },
                });

            if (!storeType) {
                throw new NotFoundException(
                    'Store type not found',
                );
            }
        }

        if (dto.name || dto.store_type_id) {
            const existingCategory =
                await this.prisma.category.findFirst({
                    where: {
                        name:
                            dto.name ?? category.name,

                        storeTypeId:
                            dto.store_type_id ??
                            category.storeTypeId,

                        NOT: {
                            id,
                        },
                    },
                });

            if (existingCategory) {
                throw new ConflictException(
                    'Category already exists for this store type',
                );
            }
        }

        let imageUrl =  dto.image ?? category.image;
        let image_id = category.image_id;

       

        const updated =
            await this.prisma.category.update({
                where: { id },

                data: {
                    name:
                        dto.name ?? category.name,

                    description:
                        dto.description ??
                        category.description,

                    storeTypeId:
                        dto.store_type_id ??
                        category.storeTypeId,

                    image: imageUrl,
                    image_id: image_id,
                },
            });

        return {
            success: true,
            data: updated,
        };
    }


    async delete(id: number) {
        const category =
            await this.prisma.category.findUnique({
                where: { id },
            });

        if (!category) {
            throw new NotFoundException(
                'Category not found',
            );
        }

        await this.prisma.category.delete({
            where: { id },
        });

        if ( category.image_id ) {
            await this.cloudinary.deleteImage(
                category.image_id,
            );
        }

        return {
            success: true,
        };
    }

}
