import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Post } from '@nestjs/common';
import { IsCustomer } from '../../common/decorators/roles.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import type { OrderResponseDto } from './dto/order-response.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@IsCustomer()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(
    @CurrentUser('id') customerId: string,
    @Body() body: CreateOrderDto,
  ): Promise<OrderResponseDto> {
    return this.orders.create(customerId, body);
  }
}
