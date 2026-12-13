import { http } from './http';
import { ENDPOINTS } from '../endpoints';
import type { AdminAccount, AdminListParams, AdminListResponse, AdminRole } from '@/types/admin';

export interface AdminCreatePayload {
  name: string;
  email: string;
  password: string;
  role?: AdminRole;
}

export interface AdminUpdatePayload {
  name?: string;
  email?: string;
  password?: string;
  role?: AdminRole;
  isActive?: boolean;
}

export function listAdmins(params: AdminListParams) {
  return http.get<AdminListResponse>(ENDPOINTS.admin.admins.list, { ...params });
}

export function getAdmin(id: number) {
  return http.get<AdminAccount>(ENDPOINTS.admin.admins.detail(id));
}

export function createAdmin(payload: AdminCreatePayload) {
  return http.post<AdminAccount>(ENDPOINTS.admin.admins.list, payload);
}

export function updateAdmin(id: number, payload: AdminUpdatePayload) {
  return http.patch<AdminAccount>(ENDPOINTS.admin.admins.detail(id), payload);
}
