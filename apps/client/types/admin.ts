export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface AdminAccount {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  imageUrl: string | null;
  imagePath: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminListResponse {
  results: AdminAccount[];
  nextCursor: number | null;
}

export interface AdminListParams {
  search?: string;
  role?: AdminRole;
  isActive?: boolean;
  cursor?: number;
  limit?: number;
}
