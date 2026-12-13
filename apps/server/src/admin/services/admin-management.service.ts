import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { ILike, Not } from 'typeorm';
import { DatabaseService } from '../../database/database.service';
import { AdminUser } from '../../database/entities/person/admin-user.entity';
import { AdminRole } from '../../database/enums/admin-role.enum';
import { CursorPagination } from '../../shared/decorators/cursor-pagination-params.decorator';
import { getCursorPaginateData } from '../../shared/utils/cursor-paginate.util';
import { likeContains } from '../../shared/utils/like.util';
import { CreateAdminDto } from '../dtos/create-admin.dto';
import { ListAdminQueryDto } from '../dtos/list-admin-query.dto';
import { UpdateAdminDto } from '../dtos/update-admin.dto';

type SafeAdmin = Omit<AdminUser, 'passwordHash'>;

@Injectable()
export class AdminManagementService {
  constructor(private readonly databaseService: DatabaseService) {}

  async list(query: ListAdminQueryDto, pagination: CursorPagination) {
    const qb = this.databaseService.adminUser
      .createQueryBuilder('admin')
      .orderBy('admin.id', 'DESC')
      .take(pagination.limit);

    if (query.search) {
      qb.andWhere('(admin.name ILIKE :search OR admin.email ILIKE :search)', {
        search: likeContains(query.search),
      });
    }
    if (query.role !== undefined) {
      qb.andWhere('admin.role = :role', { role: query.role });
    }
    if (query.isActive !== undefined) {
      qb.andWhere('admin.isActive = :isActive', { isActive: query.isActive });
    }
    if (pagination.cursor > 0) {
      qb.andWhere('admin.id < :cursor', { cursor: pagination.cursor });
    }

    const page = getCursorPaginateData(await qb.getMany(), pagination.limit);
    return { ...page, results: page.results.map((admin) => this.toSafeAdmin(admin)) };
  }

  async details(id: number) {
    return this.toSafeAdmin(await this.findOrThrow(id));
  }

  async create(dto: CreateAdminDto) {
    await this.assertEmailIsUnique(dto.email);

    const admin = this.databaseService.adminUser.create({
      name: dto.name,
      email: dto.email,
      passwordHash: await bcrypt.hash(dto.password, 10),
      role: dto.role ?? AdminRole.ADMIN,
      isActive: true,
    });

    return this.toSafeAdmin(await this.databaseService.adminUser.save(admin));
  }

  // `currentAdminId` is the signed-in super admin making the change. Their own
  // role and active state can't be changed here, so a super admin can never
  // lock themselves out this way.
  async update(id: number, dto: UpdateAdminDto, currentAdminId: number) {
    const admin = await this.findOrThrow(id);

    if (id === currentAdminId && (dto.role !== undefined || dto.isActive !== undefined)) {
      throw new ForbiddenException('You cannot change your own role or active status');
    }

    if (dto.email !== undefined && dto.email !== admin.email) {
      await this.assertEmailIsUnique(dto.email, id);
      admin.email = dto.email;
    }
    if (dto.name !== undefined) {
      admin.name = dto.name;
    }
    if (dto.password !== undefined) {
      admin.passwordHash = await bcrypt.hash(dto.password, 10);
    }
    if (dto.role !== undefined) {
      admin.role = dto.role;
    }
    if (dto.isActive !== undefined) {
      admin.isActive = dto.isActive;
    }

    return this.toSafeAdmin(await this.databaseService.adminUser.save(admin));
  }

  private async findOrThrow(id: number): Promise<AdminUser> {
    const admin = await this.databaseService.adminUser.findOne({ where: { id } });
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }
    return admin;
  }

  private async assertEmailIsUnique(email: string, excludeId?: number) {
    const existing = await this.databaseService.adminUser.findOne({
      where: { email: ILike(email), ...(excludeId ? { id: Not(excludeId) } : {}) },
    });
    if (existing) {
      throw new BadRequestException('An admin with this email already exists');
    }
  }

  private toSafeAdmin(admin: AdminUser): SafeAdmin {
    const { passwordHash: _passwordHash, ...safe } = admin;
    return safe;
  }
}
