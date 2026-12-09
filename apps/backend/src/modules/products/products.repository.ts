import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryItem } from './entities/inventory-item.entity';
import { Product } from './entities/product.entity';

type NewProduct = Pick<
  Product,
  | 'organizationId'
  | 'categoryId'
  | 'name'
  | 'description'
  | 'price'
  | 'imagePath'
>;

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  create(data: NewProduct, inventoryNumbers: string[]): Promise<Product> {
    return this.products.manager.transaction(async (manager) => {
      const products = manager.getRepository(Product);
      const product = await products.save(products.create(data));
      await manager.insert(
        InventoryItem,
        inventoryNumbers.map((inventoryNumber) => ({
          productId: product.id,
          inventoryNumber,
        })),
      );

      return product;
    });
  }
}
