import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// import { PrismaClient } from '../generated/prisma/client';

import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from 'src/generated/prisma/client';


@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        const isProduction = process.env.NODE_ENV === 'production';
        const adapter = new PrismaMariaDb({
            host: process.env.DATABASE_HOST,
            port: Number(process.env.DATABASE_PORT),
            user: process.env.DATABASE_USER,
            password: process.env.DATABASE_PASSWORD,
            database: process.env.DATABASE_NAME,
            // ssl: true,
            ssl: !isProduction
                ? false
                : true,
            connectionLimit: 5,
            connectTimeout: 10000,
        });
        super({ adapter, log: ['info', 'warn', 'error'] });
    }


    // check the connection of database
    async onModuleInit() {
        try {
            await this.$connect();
            await this.$queryRaw`SELECT 1`;
            console.log('✅ Prisma connected to MySQL');
        } catch (error) {
            console.error('❌ Prisma connection error:', error);
            throw error;
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
        console.log('🔌 Prisma disconnected from MySQL');
    }
}
