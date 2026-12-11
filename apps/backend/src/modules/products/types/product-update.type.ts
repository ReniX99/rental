import type { Product } from '../entities/product.entity';

export type ProductUpdate = Partial<
  Pick<Product, 'categoryId' | 'name' | 'description' | 'price' | 'imagePath'>
>;
