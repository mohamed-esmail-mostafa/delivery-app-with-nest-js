import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SettingDto } from './dto/settings.dto';

@Injectable()
export class SettingsService {
    constructor(private readonly prisma: PrismaService) { }

    async getSettings() {
        return this.prisma.setting.findUnique({
            where: { id: 1 },
        });
    }

    async updateSettings(dto: SettingDto) {
        return this.prisma.setting.upsert({
            where: { id: 1 },

            create: {
                id: 1,
                ...dto,
            },

            update: {
                ...dto,
            },
        });
    }
}
