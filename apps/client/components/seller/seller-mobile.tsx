'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronLeft, House, Menu, Package, ReceiptText } from 'lucide-react';
import { listHelpTopics } from '@/lib/api/seller-help';
import { NAV_LABEL } from '@/lib/seller-nav';
import type { HelpTopicSummary } from '@/lib/seller-help/types';

// The phone layout copies the seller app: a bar at the bottom with Home, Orders, Products and More,
// and a plain title bar at the top. Everything else lives under More.
const TABS = [
  { key: 'dashboard', href: '/seller/dashboard', label: 'Home', icon: House },
  { key: 'orders', href: '/seller/orders', label: 'Orders', icon: ReceiptText },
  { key: 'products', href: '/seller/products', label: 'Products', icon: Package },
  { key: 'more', href: '/seller/more', label: 'More', icon: Menu },
] as const;

const section = (pathname: string) => pathname.split('/')[2] ?? 'dashboard';

/** Pages with their own tab keep it lit; every other page lights More. */
export function MobileTabBar() {
  const pathname = usePathname();
  const current = section(pathname);
  const lit = TABS.some((t) => t.key === current) ? current : 'more';
  return (
    <nav aria-label="Seller" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {TABS.map((t) => {
        const Icon = t.icon;
        const on = t.key === lit;
        return (
          <Link key={t.key} href={t.href} aria-current={on ? 'page' : undefined} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium ${on ? 'text-foreground' : 'text-muted-foreground'}`}>
            <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${on ? 'bg-accent' : ''}`}>
              <Icon className="h-[22px] w-[22px]" strokeWidth={on ? 2.4 : 1.8} />
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** The phone's title: the section name, and a back arrow on any page inside a section. */
export function MobileTitle({ shopName }: { shopName?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const parts = pathname.split('/').filter(Boolean);
  const key = section(pathname);
  const deep = parts.length > 2 && key !== 'more';
  const title = key === 'more' ? 'More' : key === 'dashboard' ? (shopName ?? 'My shop') : (NAV_LABEL[key] ?? (key === 'help' ? 'Help' : 'Seller'));
  return (
    <div className="flex min-w-0 flex-1 items-center gap-1 md:hidden">
      {deep && (
        <button type="button" aria-label="Back" onClick={() => router.back()} className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground hover:bg-muted">
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      <h1 className="truncate text-xl font-semibold text-foreground" style={{ fontFamily: 'var(--font-display), var(--font-sans)' }}>{title}</h1>
    </div>
  );
}

/** Help has a side menu on a computer; on a phone the topics become a row of chips under the title bar. */
export function HelpTopicStrip() {
  const pathname = usePathname();
  const [topics, setTopics] = useState<HelpTopicSummary[] | null>(null);
  const inHelp = pathname.startsWith('/seller/help');
  useEffect(() => {
    if (!inHelp || topics) return;
    let live = true;
    listHelpTopics().then((t) => live && setTopics(t)).catch(() => live && setTopics([]));
    return () => {
      live = false;
    };
  }, [inHelp, topics]);
  if (!inHelp || !topics?.length) return null;
  const current = pathname.split('/')[3] ?? topics[0].slug;
  return (
    <div className="mb-2 flex gap-2 overflow-x-auto pb-1 md:hidden">
      {topics.map((t) => (
        <Link key={t.slug} href={`/seller/help/${t.slug}`} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${t.slug === current ? 'border-foreground bg-foreground text-background' : 'border-border bg-card text-foreground'}`}>
          {t.title}
        </Link>
      ))}
    </div>
  );
}
