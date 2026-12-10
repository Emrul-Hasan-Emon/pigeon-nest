'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, LogOut } from 'lucide-react';
import { SellerFrame } from '@/components/seller/seller-frame';
import { clearSellerToken } from '@/lib/auth/seller-token';
import { NAV_ITEMS } from '@/lib/seller-nav';

// The phone's "More" tab, the same grouping as the seller app. On a computer the sidebar already shows all of this.
const SECTIONS: { title: string; keys: string[] }[] = [
  { title: 'Account', keys: ['profile'] },
  { title: 'Money', keys: ['payments', 'payment-claims', 'payment-accounts', 'returns', 'refunds', 'commission', 'statements', 'reports'] },
  { title: 'Customers', keys: ['offers', 'questions', 'reviews', 'wishlist'] },
  { title: 'Help', keys: ['dashboard-guide'] },
];

export default function SellerMorePage() {
  const router = useRouter();
  const items = new Map(NAV_ITEMS.map((i) => [i.key, i]));
  return (
    <SellerFrame width="max-w-2xl">
      <div className="space-y-5">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{s.title}</h2>
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {s.keys.map((k) => {
                const item = items.get(k);
                if (!item) return null;
                const Icon = item.icon;
                return (
                  <Link key={k} href={item.href} className="flex min-h-14 items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 active:bg-muted">
                    <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    <span className="flex-1 text-base font-medium text-foreground">{item.label}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
        <button
          type="button"
          onClick={() => {
            clearSellerToken();
            router.replace('/seller/login');
          }}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card text-base font-semibold text-destructive active:bg-muted"
        >
          <LogOut className="h-5 w-5" />
          Sign out
        </button>
      </div>
    </SellerFrame>
  );
}
