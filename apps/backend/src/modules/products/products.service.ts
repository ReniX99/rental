import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { CategoriesService } from '../categories/categories.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { S3StorageService } from '../s3-storage/s3-storage.service';
import type { CreateProductDto } from './dto/create-product.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import { ProductsRepository } from './products.repository';

export interface ProductPhoto {
  buffer: Buffer;
  mimetype: string;
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly products: ProductsRepository,
    private readonly organizations: OrganizationsService,
    private readonly categories: CategoriesService,
    private readonly storage: S3StorageService,
  ) {}

  async create(
    ownerId: string,
    {
      categoryId,
      name,
      description,
      price,
      inventoryNumberPrefix,
      quantity,
    }: CreateProductDto,
    photo?: ProductPhoto,
  ): Promise<ProductResponseDto> {
    const organizationId = await this.organizations.getIdForOwner(ownerId);
    await this.categories.findOne(categoryId);

    const imagePath = photo
      ? `products/${organizationId}/${randomUUID()}`
      : null;
    const imageUrl =
      photo && imagePath
        ? await this.storage.uploadImage(
            imagePath,
            photo.buffer,
            photo.mimetype,
          )
        : null;
    const [whole, cents = ''] = price.split('.');
    const normalizedPrice = `${whole.replace(/^0+(?=\d)/u, '')}.${cents.padEnd(2, '0')}`;

    const inventoryNumbers = Array.from(
      { length: quantity },
      (_, index) => `${inventoryNumberPrefix}-${index + 1}`,
    );
    const product = await this.products.create(
      {
        organizationId,
        categoryId,
        name,
        description: description || null,
        price: normalizedPrice,
        imagePath,
      },
      inventoryNumbers,
    );

    return {
      id: product.id,
      organizationId: product.organizationId,
      categoryId: product.categoryId,
      name: product.name,
      description: product.description,
      price: product.price,
      imageUrl,
      isActive: product.isActive,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
