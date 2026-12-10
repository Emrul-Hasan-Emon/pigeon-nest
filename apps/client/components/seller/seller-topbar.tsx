'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { AttentionBell } from '@/components/ui/attention-bell';
import { ProfileMenu } from '@/components/ui/profile-menu';
import { sellerTodoItems } from '@/components/dashboard/seller-todo';
import { getSellerAttention } from '@/lib/api/dashboard';
import { getMyProfile } from '@/lib/api/seller-portal';
import { clearSellerToken } from '@/lib/auth/seller-token';
import { MobileTitle } from './seller-mobile';

/** On a computer: the trail of pages. On a phone: a plain title bar (with a back arrow inside a section). */
export function SellerTopbar() {
  const router = useRouter();
  const [shopName, setShopName] = useState<string | null>(null);
  useEffect(() => {
    getMyProfile().then((s) => setShopName(s.name)).catch(() => undefined);
  }, []);
  return (
    <header className="fixed inset-x-0 top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/75 md:left-56 md:h-16 md:gap-4 md:bg-card/85 md:px-6">
      <MobileTitle shopName={shopName} />
      <div className="hidden min-w-0 md:block">
        <Breadcrumbs rootLabel="Seller" rootPath="/seller" homeHref="/seller/dashboard" />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <AttentionBell load={getSellerAttention} items={sellerTodoItems} />
        <span className="mx-1 hidden h-6 w-px bg-border md:block" aria-hidden="true" />
        <ProfileMenu
          fallbackName="Seller"
          load={() => getMyProfile().then((s) => ({ name: s.name, email: s.email ?? s.phone, role: null }))}
          onLogout={() => {
            clearSellerToken();
            router.replace('/seller/login');
          }}
        />
      </div>
    </header>
  );
}
