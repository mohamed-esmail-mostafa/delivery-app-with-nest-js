import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import {  createAuth } from './lib/auth';
import { SettingsModule } from './settings/settings.module';
import { ConfigModule } from '@nestjs/config';
import { PlacesModule } from './places/places.module';
import { AreasModule } from './areas/areas.module';
import { StoreTypesModule } from './store-types/store-types.module';
import { CategoriesModule } from './categories/categories.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { StoresModule } from './stores/stores.module';
import { BannerModule } from './banner/banner.module';
import { UsersModule } from './users/users.module';
import { AttributesModule } from './attributes/attributes.module';
import { ProductsModule } from './products/products.module';
import { MediaModule } from './media/media.module';
import { OrdersModule } from './orders/orders.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule.forRootAsync({
      imports: [PrismaModule],
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => ({
        auth: createAuth(prisma),
      }),
    }),
    
    SettingsModule,
    PlacesModule,
    AreasModule,
    StoreTypesModule,
    CategoriesModule,
    CloudinaryModule,
    StoresModule,
    BannerModule,
    UsersModule,
    AttributesModule,
    ProductsModule,
    MediaModule,
    OrdersModule,
    
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
