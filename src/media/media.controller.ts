import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { MediaService } from './media.service';
import { Controller, Get,Query,Delete ,Param, Body} from '@nestjs/common';

@Controller('media')
export class MediaController {

    constructor(private readonly mediaService: MediaService) { }


    // GET /media
    @AllowAnonymous()
    @Get()
    async getImages(
        @Query('nextCursor') nextCursor?: string,
        @Query('folder') folder?: string,
    ) {
        return this.mediaService.getImages(nextCursor, folder);
    }

    // GET /media/folders
    @AllowAnonymous()
    @Get('folders')
    async getFolders() {
        return this.mediaService.getFolders();
    }

    // DELETE /media/:publicId
    // @Delete(':publicId')
    // async deleteImage(@Param('publicId') publicId: string) {
    //     return this.mediaService.deleteImage(publicId);
    // }

     @AllowAnonymous()
    @Delete()
    async deleteImage(@Body('publicId') publicId: string) {
        return this.mediaService.deleteImage(publicId);
    }

}
