import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { randomBytes } from 'crypto';
import { Prisma } from 'src/generated/prisma/client';



@Injectable()
export class OrdersService {

    constructor(private readonly prisma: PrismaService) { }

    async createOrder(dto: CreateOrderDto) {
    
        if (!dto.stores?.length) {
            throw new BadRequestException(
                'Order must contain at least one store',
            );
        }

        // 2. Create order transaction
        const result = await this.prisma.$transaction(async (tx) => {
            // Create Order Group
            const orderGroup = await this.createOrderGroup(tx, dto);

            // Create Orders for all stores
            const orders: any[] = [];

            for (const store of dto.stores) {
                const order = await this.createStoreOrder(
                    tx,
                    orderGroup.id,
                    store,
                );

                orders.push(order);
            }

            return {
                orderGroup,
                orders,
            };
        });

        // 3. Return Response
        return {
            success: true,
            message: 'Order created successfully',
            order_group: result.orderGroup,
            orders: result.orders,
        };
    }




    // ====================================================
    // 1. Create Order Group
    private async createOrderGroup(tx: Prisma.TransactionClient, dto: CreateOrderDto) {
        const {
            customer_name,
            phone,
            delivery_address,
            areaId,
            area_name,
            userId,
            delivery_fee,
        } = dto;

        return tx.orderGroup.create({
            data: {
                group_code: `ORDER-${randomBytes(4).toString('hex').toUpperCase()}`,
                userId: userId ?? null,
                customer_name: customer_name ?? null,
                phone: phone ?? null,
                delivery_address: delivery_address ?? null,
                areaId: areaId ?? null,
                area_name: area_name ?? null,
                delivery_fee: delivery_fee ?? 0,
            },
        });
    }


    private async createOrderItems(
        tx: Prisma.TransactionClient,
        orderId: number,
        store: CreateOrderDto['stores'][number],
    ) {
        const validItems = (store.items ?? []).filter(
            (item): item is typeof item & {
                name: string;
                price: number;
            } =>
                !!item &&
                typeof item.name === 'string' &&
                item.name.trim().length > 0 &&
                typeof item.price === 'number' &&
                Number.isFinite(item.price) &&
                item.price >= 0,
        );

        const items = validItems.map((item) => ({
            orderId,
            name: item.name,
            price: item.price,
            quantity: item.quantity ?? 1,
            image: item.image ?? null,
            attribute_name: item.selectedAttribute?.name ?? null,
            attribute_value: item.selectedAttribute?.value ?? null,
            attribute_price: item.selectedAttribute?.price ?? null,
        }));

        if (items.length > 0) {
            await tx.orderItem.createMany({
                data: items,
            });
        }

        return items;
    }


    // 3. Create Store Order
    private async createStoreOrder(
        tx: Prisma.TransactionClient,
        orderGroupId: number,
        store: CreateOrderDto['stores'][number],
    ) {
        if (!store?.store_id) {
            throw new BadRequestException('Invalid store ID');
        }

        const order = await tx.order.create({
            data: {
                orderGroupId,
                storeId: store.store_id,
                total_price: store.total_price ?? 0,
                status: 'pending',
            },
        });

        const items = await this.createOrderItems(
            tx,
            order.id,
            store,
        );

        return {
            ...order,
            items,
        };
    }
}
