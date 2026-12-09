import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationsModule } from '../organizations/organizations.module';
import { InventoryItem } from './entities/inventory-item.entity';
import { InventoryItemsController } from './inventory-items.controller';
import { InventoryItemsRepository } from './inventory-items.repository';
import { InventoryItemsService } from './inventory-items.service';

@Module({
  imports: [TypeOrmModule.forFeature([InventoryItem]), OrganizationsModule],
  controllers: [InventoryItemsController],
  providers: [InventoryItemsRepository, InventoryItemsService],
})
export class InventoryItemsModule {}
