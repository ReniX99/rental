export class OrganizationResponseDto {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  address: string;
  phone: string;
  email: string;
  createdAt: Date;
}
