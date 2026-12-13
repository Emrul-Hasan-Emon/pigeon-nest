import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from '../../auth/guards/admin-auth.guard';
import { SuperAdminGuard } from '../../auth/guards/super-admin.guard';
import { CurrentAdmin } from '../../auth/decorators/current-admin.decorator';
import { AdminUser } from '../../database/entities/person/admin-user.entity';
import {
  CursorPaginationParams,
  CursorPagination,
} from '../../shared/decorators/cursor-pagination-params.decorator';
import { ParseIdPipe } from '../../shared/pipes/parse-id.pipe';
import { AdminManagementService } from '../services/admin-management.service';
import { CreateAdminDto } from '../dtos/create-admin.dto';
import { UpdateAdminDto } from '../dtos/update-admin.dto';
import { ListAdminQueryDto } from '../dtos/list-admin-query.dto';

// Super-admin only: lets a super admin create and manage other admin accounts.
@UseGuards(AdminAuthGuard, SuperAdminGuard)
@Controller({ path: 'api/admin/admins', version: '1' })
export class AdminManagementController {
  constructor(private readonly adminManagementService: AdminManagementService) {}

  @Get()
  list(@Query() query: ListAdminQueryDto, @CursorPaginationParams() pagination: CursorPagination) {
    return this.adminManagementService.list(query, pagination);
  }

  @Get(':id')
  details(@Param('id', ParseIdPipe) id: number) {
    return this.adminManagementService.details(id);
  }

  @Post()
  create(@Body() dto: CreateAdminDto) {
    return this.adminManagementService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIdPipe) id: number, @Body() dto: UpdateAdminDto, @CurrentAdmin() currentAdmin: AdminUser) {
    return this.adminManagementService.update(id, dto, currentAdmin.id);
  }
}
