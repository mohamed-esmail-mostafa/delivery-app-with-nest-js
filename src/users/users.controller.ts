
import {
    Controller,
    Patch,
    Param,
    Body,
    Headers,
    Post,
    Get,
    Query,
    // Request,
    Req
} from '@nestjs/common';
import type { Request } from 'express';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Controller('users')
export class UsersController {


    constructor(
        private readonly userService: UsersService,
        private prisma: PrismaService
    ) { }

    @AllowAnonymous()
    @Post()
    create(@Body() dto: CreateUserDto) {
        return this.userService.create(dto)
    }

    @AllowAnonymous()
    @Get()
    async findAll(@Query() query: QueryUsersDto) {
        return this.userService.findAll(query)
    }

    @AllowAnonymous()
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() dto: UpdateUserDto,
        @Headers() headers: Record<string, string | string[] | undefined>,
    ) {
        return this.userService.update(id, dto, headers)
    }


    @Patch(':id/role')
    updateRole(
        @Param('id') id: string,
        @Body() dto: UpdateUserRoleDto,
        @Headers() headers: Headers,
    ) {
        return this.userService.updateRole(
            id,
            dto.role,
            headers,
        );

    }



    @Get('/test')
    test(@Req() req: Request) {
        return {
            headers: req.headers,
            cookies: req.cookies,
            authorization: req.headers.authorization,
            cookie: req.headers.cookie,
        };
    }
}
