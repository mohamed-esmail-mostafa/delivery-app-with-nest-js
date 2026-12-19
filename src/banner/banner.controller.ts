import { Controller, Get } from '@nestjs/common';
import { BannerService } from './banner.service';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('banner')
export class BannerController {
    constructor(private readonly bannerService:BannerService){}

    @AllowAnonymous()
    @Get()
    async getBanners(){
        return this.bannerService.getBanners()
    }
}
