import { Module } from '@nestjs/common';
import { SuperAdminGuard } from '../auth/guards/super-admin.guard';
import { AdminManagementController } from './controllers/admin-management.controller';
import { AdminManagementService } from './services/admin-management.service';

@Module({
  controllers: [AdminManagementController],
  providers: [AdminManagementService, SuperAdminGuard],
})
export class AdminModule {}
