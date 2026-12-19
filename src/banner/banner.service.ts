import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class BannerService {

constructor (private readonly prisma:PrismaService){}
    async getBanners(){
      const banners = await this.prisma.banner.findMany();

      return {
        success:true,
        data:banners
      }
    }
}
