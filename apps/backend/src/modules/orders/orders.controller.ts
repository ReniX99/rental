import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { IsCustomer } from '../../common/decorators/roles.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import type { ListOrderResponseDto } from './dto/list-order-response.dto';
import { ListOrdersQueryDto } from './dto/list-orders-query.dto';
import type { OrderResponseDto } from './dto/order-response.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@IsCustomer()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  findAll(
    @CurrentUser('id') customerId: string,
    @Query() query: ListOrdersQueryDto,
  ): Promise<ListOrderResponseDto[]> {
    return this.orders.findAllForCustomer(customerId, query);
  }

  @Post()
  create(
    @CurrentUser('id') customerId: string,
    @Body() body: CreateOrderDto,
  ): Promise<OrderResponseDto> {
    return this.orders.create(customerId, body);
  }
}
