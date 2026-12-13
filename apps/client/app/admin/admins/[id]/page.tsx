'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminAccountForm } from '@/components/admin/admins/admin-form';
import { getAdmin } from '@/lib/api/admins';
import { getAdminMe } from '@/lib/api/auth';
import { ApiError, NotFoundApiError } from '@/lib/api/http';
import { useToast } from '@/components/ui/toast';
import type { AdminAccount } from '@/types/admin';
import { LoadingBlock } from '@/components/ui/skeleton';
import { useBreadcrumbTitle } from '@/components/ui/breadcrumbs';

export default function AdminAccountDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [admin, setAdmin] = useState<AdminAccount | null>(null);
  const [isSelf, setIsSelf] = useState(false);
  useBreadcrumbTitle(admin?.name);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = Number(params.id);
    Promise.all([getAdmin(id), getAdminMe()])
      .then(([account, me]) => {
        setAdmin(account);
        setIsSelf(me.id === account.id);
      })
      .catch((error) => {
        if (error instanceof NotFoundApiError) {
          showToast('That admin no longer exists.', 'error');
        } else if (error instanceof ApiError && error.status === 403) {
          showToast("You don't have access to admin management.", 'error');
        } else {
          showToast('Failed to load admin.', 'error');
        }
        router.replace('/admin/admins');
      })
      .finally(() => setLoading(false));
  }, [params.id, router, showToast]);

  if (loading) {
    return <LoadingBlock />;
  }
  if (!admin) return null;

  return <AdminAccountForm admin={admin} isSelf={isSelf} key={admin.id} />;
}
