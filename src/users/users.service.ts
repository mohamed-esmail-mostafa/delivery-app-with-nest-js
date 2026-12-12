import {
    Injectable,
    BadRequestException,
    NotFoundException,
} from '@nestjs/common';



import { CreateUserDto } from './dto/create-user.dto';

import { QueryUsersDto } from './dto/query-users.dto';
// import { auth } from 'src/lib/auth';
import { UserRole } from './types/user-role.type';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { createAuth } from 'src/lib/auth';



@Injectable()
export class UsersService {

    private auth;

    constructor(private prisma: PrismaService) {
        this.auth = createAuth(this.prisma);
    }




    async create(dto: CreateUserDto) {
        const role: UserRole = dto.role ?? 'user';

        if (!['user', 'admin'].includes(role)) {
            throw new BadRequestException('Invalid user role');
        }

        try {
            return await this.auth.api.createUser({
                body: {
                    name: dto.name,
                    email: dto.email,
                    password: dto.password,
                    role,
                },
            });
        } catch (error) {
            throw new BadRequestException(
                error.message || 'Failed to create user',
            );
        }
    }



    async findAll(query: QueryUsersDto) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;

        const where = query.search
            ? {
                OR: [
                    {
                        name: {
                            contains: query.search,
                        },
                    },
                    {
                        email: {
                            contains: query.search,
                        },
                    },
                ],
            }
            : {};

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    emailVerified: true,
                    image: true,
                    role: true,
                    banned: true,
                    createdAt: true,
                    updatedAt: true,
                },
            }),

            this.prisma.user.count({ where }),
        ]);

        return {
            data: users,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }



    // async update(id: string, dto: UpdateUserDto) {
    //     try {
    //         return await this.auth.api.adminUpdateUser({
    //             body: {
    //                 userId: id,
    //                 data: dto,
    //             },
    //         });
    //     } catch (error) {
    //         throw new BadRequestException(
    //             error.message || 'Failed to update user',
    //         );
    //     }
    // }


    async updateRole(
        id: string,
        role: UserRole,
        headers: Headers,
    ) {
        try {
            return await this.auth.api.setRole({
                headers,
                body: {
                    userId: id,
                    role,
                },
            });
        } catch (error) {
            throw new BadRequestException(
                error.message || 'Failed to update user role',
            );
        }
    }


    async update(
        id: string, 
        dto: UpdateUserDto,
        headers: Record<string, string | string[] | undefined>,
    ) {
        try {
            const authHeaders = new Headers();

        for (const [key, value] of Object.entries(headers)) {
            if (typeof value === 'string') {
                authHeaders.set(key, value);
            } else if (Array.isArray(value)) {
                authHeaders.set(key, value.join(', '));
            }
        }

            return await this.auth.api.adminUpdateUser({
                headers: authHeaders,
                body: {
                    userId: id,
                    data: { ...dto },
                },
            });
        } catch (error) {
            console.error('Better Auth update error:', error);
            throw new BadRequestException(
                error.message || 'Failed to update user',
            );
        }
    }


}
