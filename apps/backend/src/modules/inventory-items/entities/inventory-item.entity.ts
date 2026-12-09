import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';

export enum InventoryStatus {
  ACTIVE = 'ACTIVE',
  RETIRED = 'RETIRED',
}

@Entity('inventory_items')
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.inventoryItems, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @Column('varchar', { name: 'inventory_number', length: 100 })
  inventoryNumber: string;

  @Column('varchar', { name: 'serial_number', length: 100, nullable: true })
  serialNumber: string | null;

  @Column('enum', {
    enum: InventoryStatus,
    enumName: 'inventory_status',
    default: InventoryStatus.ACTIVE,
  })
  status: InventoryStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
