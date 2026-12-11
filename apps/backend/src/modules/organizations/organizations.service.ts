import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import type { CreateOrganizationDto } from './dto/create-organization.dto';
import type { OrganizationResponseDto } from './dto/organization-response.dto';
import type { UpdateOrganizationDto } from './dto/update-organization.dto';
import type { Organization } from './entities/organization.entity';
import { OrganizationsRepository } from './organizations.repository';

@Injectable()
export class OrganizationsService {
  constructor(private readonly organizations: OrganizationsRepository) {}

  existsForOwner(ownerId: string): Promise<boolean> {
    return this.organizations.existsByOwnerId(ownerId);
  }

  async getIdForOwner(ownerId: string): Promise<string> {
    const organization = await this.organizations.findIdByOwnerId(ownerId);
    if (!organization) {
      throw new NotFoundException('Организация не найдена.');
    }

    return organization.id;
  }

  async create(
    ownerId: string,
    { name, description = null, address, phone, email }: CreateOrganizationDto,
  ): Promise<OrganizationResponseDto> {
    if (await this.existsForOwner(ownerId)) {
      throw new ConflictException('У вас уже есть созданная организация.');
    }

    await this.ensureContactsAvailable({ phone, email });
    const organization = await this.organizations.create({
      ownerId,
      name,
      description,
      address,
      phone,
      email,
    });

    return this.toResponse(organization);
  }

  async update(
    ownerId: string,
    { name, description, address, phone, email }: UpdateOrganizationDto,
  ): Promise<OrganizationResponseDto> {
    if (
      [name, description, address, phone, email].every(
        (value) => value === undefined,
      )
    ) {
      throw new BadRequestException(
        'Укажите хотя бы одно изменение организации.',
      );
    }

    const organizationId = await this.getIdForOwner(ownerId);
    await this.ensureContactsAvailable({ phone, email }, organizationId);

    const organization = await this.organizations
      .updateByOwnerId(ownerId, {
        name,
        description: description === '' ? null : description,
        address,
        phone,
        email,
      })
      .catch((error: unknown) => {
        if (
          error instanceof QueryFailedError &&
          'code' in error.driverError &&
          error.driverError.code === '23505'
        ) {
          throw new ConflictException(
            'Этот телефон или адрес электронной почты уже используется другой организацией.',
          );
        }
        throw error;
      });

    if (!organization) throw new NotFoundException('Организация не найдена.');
    return this.toResponse(organization);
  }

  private async ensureContactsAvailable(
    { phone, email }: Pick<UpdateOrganizationDto, 'phone' | 'email'>,
    excludeId?: string,
  ): Promise<void> {
    if (
      phone !== undefined &&
      (await this.organizations.existsByPhone(phone, excludeId))
    ) {
      throw new ConflictException(
        'Этот номер телефона уже используется другой организацией.',
      );
    }

    if (
      email !== undefined &&
      (await this.organizations.existsByEmail(email, excludeId))
    ) {
      throw new ConflictException(
        'Этот адрес электронной почты уже используется другой организацией.',
      );
    }
  }

  private toResponse(organization: Organization): OrganizationResponseDto {
    return {
      id: organization.id,
      ownerId: organization.ownerId,
      name: organization.name,
      description: organization.description,
      address: organization.address,
      phone: organization.phone,
      email: organization.email,
      createdAt: organization.createdAt,
    };
  }
}
