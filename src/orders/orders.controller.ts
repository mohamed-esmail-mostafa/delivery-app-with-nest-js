import { Body, Controller, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller('orders')
export class OrdersController {
    constructor(private readonly orderService:OrdersService){}

    // Create Service
    @AllowAnonymous()
    @Post()
    async createOrder(@Body() dto: CreateOrderDto){
        return this.orderService.createOrder(dto)
    }
}
