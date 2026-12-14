import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { IsOrganizationOwner } from '../../common/decorators/roles.decorator';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import type { OrganizationResponseDto } from './dto/organization-response.dto';
import type { OrganizationStatusDto } from './dto/organization-status.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationsService } from './organizations.service';

@Controller('organizations')
@IsOrganizationOwner()
@ApiBearerAuth()
export class OrganizationsController {
  constructor(private readonly organizations: OrganizationsService) {}

  @Get('me/status')
  async getStatus(
    @CurrentUser('id') ownerId: string,
  ): Promise<OrganizationStatusDto> {
    return { exists: await this.organizations.existsForOwner(ownerId) };
  }

  @Patch('me')
  update(
    @CurrentUser('id') ownerId: string,
    @Body() body: UpdateOrganizationDto,
  ): Promise<OrganizationResponseDto> {
    return this.organizations.update(ownerId, body);
  }

  @Post()
  create(
    @CurrentUser('id') ownerId: string,
    @Body() body: CreateOrganizationDto,
  ): Promise<OrganizationResponseDto> {
    return this.organizations.create(ownerId, body);
  }
}
