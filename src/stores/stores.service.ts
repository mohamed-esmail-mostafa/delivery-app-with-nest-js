import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { generateSlug } from 'src/lib/slug';
import { UpdateStoreDto } from './dto/update-store.dto';

@Injectable()
export class StoresService {

    constructor(private prisma: PrismaService) { }



    async create(dto: CreateStoreDto) {
        const placeId = Number(dto.placeId);
        const storeTypeId = Number(dto.storeTypeId);

        const store = await this.prisma.store.create({
            data: {

                userId: dto.userId,
                storeTypeId: storeTypeId,
                placeId: placeId,

                name: dto.name,
                slug: generateSlug(dto.name),
                logo: dto.logo,
                logo_id: dto.logo_id,

                address: dto.address,
                phone: dto.phone,
                latitude: dto.latitude,
                longitude: dto.longitude,
            },
        });

        return {
            success: true,
            data: store,
        };
    }




    async findAll(query: any) {
        const page = Number(query.page ?? 1);
        const limit = Number(query.limit ?? 10);
        const search = query.search?.trim();


        const where = search ? {
            OR: [
                { name: { contains: search } },
                { slug: { contains: search } },
                { address: { contains: search } },
                { phone: { contains: search } },
            ],
        }
            : {};
        const [stores, total] = await this.prisma.$transaction([
            this.prisma.store.findMany({
                where,
                orderBy: {
                    createdAt: 'desc',
                },
                // include: {
                //     storeType: true,
                //     user: true,
                // },
                skip: (page - 1) * limit,
                take: limit,
            }),

            this.prisma.store.count({ where }),
        ]);

        return {
            success: true,
            data: stores,
            total,
            page,
            limit,
        };
    }


    async update(id: number, dto: UpdateStoreDto) {

        const store = await this.prisma.store.findUnique({
            where: { id },
        });

        if (!store) {
            throw new NotFoundException('Store not found');
        }


        const updatedStore = await this.prisma.store.update({
            where: { id },
            data: {
                name: dto.name ?? store.name,
                logo: dto.logo,

                address: dto.address ?? store.address,
                phone: dto.phone ?? store.phone,

                storeTypeId: dto.storeTypeId ? Number(dto.storeTypeId) : store.storeTypeId,
                latitude: dto.latitude ?? store.latitude,
                longitude: dto.longitude ?? store.longitude,
            },
        });

        return {
            success: true,
            data: updatedStore,
        };
    }



    async getStoreCategories(storeId: number) {

        const store =
            await this.prisma.store.findUnique({
                where: { id: storeId },
                include: {
                    storeCategories: {
                        include: {
                            category: true
                        },
                        orderBy: {
                            createdAt: 'desc'
                        }
                    }

                }

            });
        if (!store) { throw new NotFoundException('Store not found') }



        const categories =
            store.storeCategories.map(
                item => item.category
            );



        return {
            success: true,
            data: categories
        };

    }



    // async assignCategoriesToStore(
    //     storeId: number,
    //     categoryIds: number[],
    // ) {
    //     const store = await this.prisma.$transaction(async (tx) => {
    //         await tx.storeCategory.deleteMany({
    //             where: {
    //                 storeId,
    //             },
    //         });

    //         await tx.storeCategory.createMany({
    //             data: categoryIds.map((categoryId) => ({
    //                 storeId,
    //                 categoryId,
    //             })),
    //             skipDuplicates: true,
    //         });

    //         return tx.store.findUnique({
    //             where: {
    //                 id: storeId,
    //             },
    //             include: {
    //                 storeCategories: {
    //                     include: {
    //                         category: true,
    //                     },
    //                 },
    //             },
    //         });
    //     });

    //     return {
    //         success: true,
    //         message: 'Categories assigned successfully',
    //         data: store,
    //     };
    // }


    async assignCategoriesToStore( storeId: number, categoryIds: number[] ) {

        const categories = await this.prisma.category.findMany({
            where:{
                id:{
                    in:categoryIds
                }
            }
        })
        
        const data = categories.map((category)=>({
            storeId:storeId,
            categoryId:category.id,
            name:category.name,
            image:category.image
        }))

        await this.prisma.storeCategory.createMany({
            data
        })


        const storeCategories = await this.prisma.storeCategory.findMany({
            where:{
                storeId:storeId
            }
        })

        // const storeCategories = await this.prisma.$transaction(async (tx) => {
        //     await tx.storeCategory.deleteMany({
        //         where: { storeId },
        //     });

        //     await tx.storeCategory.createMany({
        //         data: categoryIds.map((categoryId) => ({
        //             storeId,
        //             categoryId,

        //         })),
        //         skipDuplicates: true,
        //     });

        //     return tx.storeCategory.findMany({
        //         where: { storeId },
        //         include: {
        //             category: true,
        //         },
        //     });
        // });

        return {
            success: true,
            message: 'Categories assigned successfully',
            data: storeCategories,
        };
    }
}
