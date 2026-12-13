'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminAccountTable, ADMIN_ROLE_LABELS } from '@/components/admin/admins/admin-table';
import { useToast } from '@/components/ui/toast';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { listAdmins } from '@/lib/api/admins';
import { getAdminMe } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/http';
import type { AdminAccount, AdminRole } from '@/types/admin';
import { LoadingBlock } from '@/components/ui/skeleton';

const PAGE_SIZE = 20;

export default function AdminAccountsPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [roleFilter, setRoleFilter] = useState<'all' | AdminRole>('all');

  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [currentAdminId, setCurrentAdminId] = useState<number | null>(null);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    getAdminMe().then((me) => setCurrentAdminId(me.id));
  }, []);

  const params = useCallback(
    (cursor?: number) => ({
      search: debouncedSearch || undefined,
      role: roleFilter === 'all' ? undefined : roleFilter,
      cursor,
      limit: PAGE_SIZE,
    }),
    [debouncedSearch, roleFilter],
  );

  const fetchFirstPage = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listAdmins(params());
      setAdmins(response.results);
      setNextCursor(response.nextCursor);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        showToast("You don't have access to admin management.", 'error');
        router.replace('/admin/dashboard');
        return;
      }
      showToast('Failed to load admins.', 'error');
    } finally {
      setLoading(false);
    }
  }, [params, showToast, router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchFirstPage();
  }, [fetchFirstPage]);

  async function handleLoadMore() {
    if (nextCursor === null) return;
    setLoadingMore(true);
    try {
      const response = await listAdmins(params(nextCursor));
      setAdmins((current) => [...current, ...response.results]);
      setNextCursor(response.nextCursor);
    } catch {
      showToast('Failed to load more admins.', 'error');
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Admins</h1>
        <Link
          href="/admin/admins/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Add admin
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-72 rounded-md border border-input bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
        />
        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value as 'all' | AdminRole)}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
        >
          <option value="all">All roles</option>
          {(Object.keys(ADMIN_ROLE_LABELS) as AdminRole[]).map((role) => (
            <option key={role} value={role}>
              {ADMIN_ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </div>

      {loading ? <LoadingBlock /> : <AdminAccountTable admins={admins} currentAdminId={currentAdminId} />}

      {!loading && nextCursor !== null && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
