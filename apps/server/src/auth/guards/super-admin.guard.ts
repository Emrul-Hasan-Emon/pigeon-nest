import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { AdminUser } from '../../database/entities/person/admin-user.entity';
import { AdminRole } from '../../database/enums/admin-role.enum';

// Runs after AdminAuthGuard, which has verified the token and loaded the admin.
// Restricts a route to super admins only (admin-management routes).
@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { admin?: AdminUser }>();
    if (request.admin?.role !== AdminRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super admin can do this');
    }
    return true;
  }
}
