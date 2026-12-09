export interface ProductResponseDto {
  id: string;
  organizationId: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: string;
  quantity: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
