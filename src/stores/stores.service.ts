import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { generateSlug } from 'src/lib/slug';
import { UpdateStoreDto } from './dto/update-store.dto';
import { paginate } from 'src/lib/paginate';
import { success } from 'better-auth';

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





    // async findAll(query: any) {
    //     const page = Math.max(1, Number(query.page) || 1);
    //     const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    //     const search = query.search?.trim() || undefined;

    //     const where = search
    //         ? {
    //             OR: [
    //                 { name: { contains: search } },
    //                 { slug: { contains: search } },
    //                 { address: { contains: search } },
    //                 { phone: { contains: search } },
    //             ],
    //         }
    //         : {};

    //     const [data, total] = await this.prisma.$transaction([
    //         this.prisma.store.findMany({
    //             where,
    //             orderBy: [
    //                 { createdAt: 'desc' },
    //                 { id: 'desc' },
    //             ],
    //             skip: (page - 1) * limit,
    //             take: limit,
    //         }),

    //         this.prisma.store.count({ where }),
    //     ]);

    //     const totalPages = Math.ceil(total / limit);

    //     return {
    //         success: true,
    //         data,
    //         pagination: {
    //             total,
    //             page,
    //             limit,
    //             totalPages,
    //             hasNextPage: page < totalPages,
    //             hasPreviousPage: page > 1,
    //             nextPage: page < totalPages ? page + 1 : null,
    //             previousPage: page > 1 ? page - 1 : null,
    //         },
    //     };
    // }





    async findAll(query: any) {
        const search = query.search?.trim() || undefined;

        const where = search
            ? {
                OR: [
                    { name: { contains: search } },
                    { slug: { contains: search } },
                    { address: { contains: search } },
                    { phone: { contains: search } },
                ],
            }
            : {};

        return {
            success: true,
            ...(await paginate(
                query,
                ({ skip, take }) =>
                    this.prisma.store.findMany({
                        where,
                        orderBy: [
                            { createdAt: 'desc' },
                            { id: 'desc' },
                        ],
                        skip,
                        take,
                    }),
                () => this.prisma.store.count({ where }),
            )),
        };
    }



    async getStore(slug: string) {
        const store = await this.prisma.store.findUnique({
            where: { slug },
        });

        if (!store) {
            throw new NotFoundException('Store not found');
        }

        return {
            success: true,
            data: store
        }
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

        const store = await this.prisma.store.findUnique({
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



        // const categories =
        //     store.storeCategories.map(
        //         item => item.category
        //     );

        const categories = store.storeCategories.map(item => ({
            ...item.category,
            storeCategoryId: item.id,
        }));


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


    async assignCategoriesToStore(storeId: number, categoryIds: number[]) {

        const categories = await this.prisma.category.findMany({
            where: {
                id: {
                    in: categoryIds
                }
            }
        })

        const data = categories.map((category) => ({
            storeId: storeId,
            categoryId: category.id,
            name: category.name,
            image: category.image
        }))

        await this.prisma.storeCategory.createMany({
            data
        })


        const storeCategories = await this.prisma.storeCategory.findMany({
            where: {
                storeId: storeId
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


    // Get Store By Place
    // async getStoresByPlace(placeId: number, query: any) {
    //     const search = query.search?.trim() || undefined;

    //     const where = {
    //         placeId,
    //         ...(search && {
    //             OR: [
    //                 { name: { contains: search } },
    //                 { slug: { contains: search } },
    //                 { address: { contains: search } },
    //                 { phone: { contains: search } },
    //             ],
    //         }),
    //     };

    //     return {
    //         success: true,
    //         ...(await paginate(
    //             query,
    //             ({ skip, take }) =>
    //                 this.prisma.store.findMany({
    //                     where,
    //                     orderBy: [
    //                         { createdAt: 'desc' },
    //                         { id: 'desc' },
    //                     ],
    //                     skip,
    //                     take,
    //                 }),
    //             () => this.prisma.store.count({ where }),
    //         )),
    //     };
    // }


    async getStoresByPlace(placeId: number, query: any) {
        const search = query.search?.trim() || undefined;

        const storeTypeId = query.storeTypeId
            ? Number(query.storeTypeId)
            : undefined;

        const where = {
            placeId,

            ...(storeTypeId && {
                storeTypeId,
            }),

            ...(search && {
                OR: [
                    { name: { contains: search } },
                    { slug: { contains: search } },
                    { address: { contains: search } },
                    { phone: { contains: search } },
                ],
            }),
        };

        return {
            success: true,
            ...(await paginate(
                query,
                ({ skip, take }) =>
                    this.prisma.store.findMany({
                        where,
                        orderBy: [
                            { createdAt: 'desc' },
                            { id: 'desc' },
                        ],
                        skip,
                        take,
                        include: {
                            storeType: true,
                            // place: true,
                        },
                    }),
                () => this.prisma.store.count({ where }),
            )),
        };
    }
}
