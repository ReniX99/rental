import type {
  ListOrderResponseDto,
  OrderedProductResponseDto,
} from './list-order-response.dto';

export interface OrganizationOrderedProductResponseDto extends OrderedProductResponseDto {
  inventoryNumbers: string[];
}

export interface ListOrganizationOrderResponseDto extends Omit<
  ListOrderResponseDto,
  'organizationId' | 'products'
> {
  customerId: string;
  products: OrganizationOrderedProductResponseDto[];
}
