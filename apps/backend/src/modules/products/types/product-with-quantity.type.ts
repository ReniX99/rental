import type { Product } from '../entities/product.entity';

export interface ProductWithQuantity {
  product: Product;
  quantity: number;
}
