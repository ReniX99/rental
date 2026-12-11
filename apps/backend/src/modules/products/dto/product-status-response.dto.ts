import type { ProductResponseDto } from './product-response.dto';

export type ProductStatusResponseDto = Pick<
  ProductResponseDto,
  'id' | 'isActive'
>;
