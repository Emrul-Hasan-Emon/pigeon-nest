'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createAdmin, updateAdmin } from '@/lib/api/admins';
import { ApiError, NotFoundApiError } from '@/lib/api/http';
import { useToast } from '@/components/ui/toast';
import type { AdminAccount, AdminRole } from '@/types/admin';
import { ADMIN_ROLE_LABELS } from './admin-table';

const INPUT =
  'mt-1 w-full rounded-md border border-input px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none';

const ROLE_OPTIONS: AdminRole[] = ['super_admin', 'admin', 'editor'];

export function AdminAccountForm({ admin, isSelf }: { admin?: AdminAccount; isSelf?: boolean }) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEdit = admin !== undefined;

  const initial = useMemo(
    () => ({
      name: admin?.name ?? '',
      email: admin?.email ?? '',
      role: (admin?.role ?? 'admin') as AdminRole,
      isActive: admin?.isActive ?? true,
    }),
    [admin],
  );

  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>(initial.role);
  const [isActive, setIsActive] = useState(initial.isActive);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Name is required.');
    if (!email.trim()) return setError('Email is required.');
    if (!isEdit && password.length < 6) return setError('Password must be at least 6 characters.');
    if (isEdit && password && password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateAdmin(admin.id, {
          name: name !== initial.name ? name : undefined,
          email: email !== initial.email ? email : undefined,
          password: password || undefined,
          role: !isSelf && role !== initial.role ? role : undefined,
          isActive: !isSelf && isActive !== initial.isActive ? isActive : undefined,
        });
        showToast('Admin updated.', 'success');
        router.refresh();
        router.push('/admin/admins');
      } else {
        await createAdmin({ name, email, password, role });
        showToast('Admin created.', 'success');
        router.push('/admin/admins');
      }
    } catch (err) {
      if (err instanceof NotFoundApiError) {
        showToast('That admin no longer exists.', 'error');
        router.push('/admin/admins');
        return;
      }
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{isEdit ? 'Admin details' : 'Add admin'}</h1>
        <Link href="/admin/admins" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back
        </Link>
      </div>

      {error && <p className="mb-3 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="text-sm text-foreground">
            Name *
            <input className={INPUT} required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="text-sm text-foreground">
            Email *
            <input type="email" required className={INPUT} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="text-sm text-foreground">
            {isEdit ? 'New password (leave blank to keep)' : 'Password *'}
            <input
              type="password"
              required={!isEdit}
              autoComplete="new-password"
              className={INPUT}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="text-sm text-foreground">
            Role
            <select
              className={INPUT}
              value={role}
              disabled={isSelf}
              onChange={(e) => setRole(e.target.value as AdminRole)}
            >
              {ROLE_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {ADMIN_ROLE_LABELS[value]}
                </option>
              ))}
            </select>
          </label>

          {isEdit && (
            <label className="flex items-center gap-2 text-sm text-foreground md:col-span-2">
              <input
                type="checkbox"
                disabled={isSelf}
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              Active (unchecking blocks this admin from signing in)
            </label>
          )}
        </div>

        {isSelf && (
          <p className="mt-3 text-xs text-muted-foreground">
            You can&apos;t change your own role or active status — ask another super admin.
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? 'Saving…' : isEdit ? 'Update admin' : 'Create admin'}
        </button>
      </form>
    </div>
  );
}
