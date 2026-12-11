import type { OrderResponseDto } from './order-response.dto';

export interface OrderedProductResponseDto {
  productId: string;
  name: string;
  quantity: number;
  price: string;
}

export interface ListOrderResponseDto extends Omit<
  OrderResponseDto,
  'customerId' | 'items'
> {
  organizationName: string;
  products: OrderedProductResponseDto[];
}
