import { Controller, Get, Put, Body } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { SettingDto } from './dto/settings.dto';
import { Session, UserSession, AllowAnonymous, OptionalAuth } from '@thallesp/nestjs-better-auth';

@Controller('settings')
export class SettingsController {
    constructor(private readonly settingsService: SettingsService) { }

    @Get()
    @AllowAnonymous()
    getSettings() {
        return this.settingsService.getSettings();
    }


    @Put()
    @AllowAnonymous()
    updateSettings(@Body() dto: SettingDto) {
        return this.settingsService.updateSettings(dto);
    }
}
