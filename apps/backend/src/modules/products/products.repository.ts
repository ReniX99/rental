import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryItem } from '../inventory-items/entities/inventory-item.entity';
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

  async findAllByOrganizationId(
    organizationId: string,
  ): Promise<{ product: Product; quantity: number }[]> {
    const { entities, raw } = await this.products
      .createQueryBuilder('product')
      .innerJoin('product.category', 'category')
      .leftJoin('product.inventoryItems', 'item')
      .addSelect('COUNT(item.id)', 'quantity')
      .where('product.organizationId = :organizationId', { organizationId })
      .groupBy('product.id')
      .addGroupBy('category.name')
      .orderBy('product.isActive', 'DESC')
      .addOrderBy('category.name', 'ASC')
      .addOrderBy('product.name', 'ASC')
      .addOrderBy('product.id', 'ASC')
      .getRawAndEntities<{ product_id: string; quantity: string }>();

    const quantities = new Map(
      raw.map(({ product_id, quantity }) => [product_id, Number(quantity)]),
    );

    return entities.map((product) => ({
      product,
      quantity: quantities.get(product.id) ?? 0,
    }));
  }

  findByIdAndOrganizationId(
    id: string,
    organizationId: string,
  ): Promise<Product | null> {
    return this.products.findOne({
      where: { id, organizationId },
      relations: { inventoryItems: true },
      order: { inventoryItems: { createdAt: 'ASC', id: 'ASC' } },
    });
  }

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
