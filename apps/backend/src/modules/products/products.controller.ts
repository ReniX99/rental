import { CurrentUser } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseFilePipeBuilder,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsOrganizationOwner } from '../../common/decorators/roles.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import type { ProductDetailsResponseDto } from './dto/product-details-response.dto';
import type { ProductResponseDto } from './dto/product-response.dto';
import { ProductsService, type ProductPhoto } from './products.service';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

@Controller('products')
@IsOrganizationOwner()
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll(@CurrentUser('id') ownerId: string): Promise<ProductResponseDto[]> {
    return this.products.findAllForOwner(ownerId);
  }

  @Get(':id')
  findOne(
    @CurrentUser('id') ownerId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProductDetailsResponseDto> {
    return this.products.findOneForOwner(ownerId, id);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: MAX_PHOTO_SIZE + 1, files: 1, fields: 6 },
    }),
  )
  create(
    @CurrentUser('id') ownerId: string,
    @Body() body: CreateProductDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({ maxSize: MAX_PHOTO_SIZE + 1 })
        .addFileTypeValidator({
          fileType: /^image\/(?:jpeg|png|webp)$/u,
          overrideMimeType: true,
          errorMessage: 'Загрузите фотографию в формате JPEG, PNG или WebP.',
        })
        .build({ fileIsRequired: false }),
    )
    photo?: ProductPhoto,
  ): Promise<ProductResponseDto> {
    return this.products.create(ownerId, body, photo);
  }
}
