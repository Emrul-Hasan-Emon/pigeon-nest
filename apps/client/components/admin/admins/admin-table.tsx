'use client';

import Link from 'next/link';
import type { AdminAccount, AdminRole } from '@/types/admin';
import { Avatar } from '../initials-avatar';

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super admin',
  admin: 'Admin',
  editor: 'Editor',
};

export function AdminAccountTable({ admins, currentAdminId }: { admins: AdminAccount[]; currentAdminId: number | null }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-muted">
          <tr>
            {['Avatar', 'Name', 'Email', 'Role', 'Status', 'Created'].map((h) => (
              <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground">
                {h}
              </th>
            ))}
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {admins.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                No admins found.
              </td>
            </tr>
          )}
          {admins.map((admin) => (
            <tr key={admin.id} className="border-t border-border">
              <td className="px-4 py-3">
                <Avatar name={admin.name} url={admin.imageUrl} />
              </td>
              <td className="px-4 py-3 font-medium text-foreground">
                {admin.name}
                {admin.id === currentAdminId && (
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">You</span>
                )}
              </td>
              <td className="px-4 py-3 text-muted-foreground">{admin.email}</td>
              <td className="px-4 py-3 text-muted-foreground">{ADMIN_ROLE_LABELS[admin.role]}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    admin.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {admin.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3 text-muted-foreground">{new Date(admin.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/admin/admins/${admin.id}`} className="font-medium text-primary hover:opacity-70">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
