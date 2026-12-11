import type { ProductResponseDto } from './product-response.dto';

export interface AvailableProductResponseDto extends ProductResponseDto {
  categoryName: string;
  organizationName: string;
}

export interface AvailableProductsResponseDto {
  items: AvailableProductResponseDto[];
  page: number;
  limit: number;
  total: number;
}
