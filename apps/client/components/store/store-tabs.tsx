'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Receipt, ShoppingBag, Store, UserRound } from 'lucide-react';
import { useCart } from '@/lib/cart/cart-context';

const starts = (pathname: string, ...prefixes: string[]) => prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/**
 * The phone's bottom bar, the same five places as the buyer app: Home, Categories, Cart, Orders and Account.
 * A computer shows the header's links instead, so this is hidden from the medium width up.
 */
export function StoreTabs() {
  const pathname = usePathname();
  const { summary } = useCart();
  const tabs = [
    { href: '/', label: 'Home', icon: Store, on: pathname === '/' },
    { href: '/categories', label: 'Categories', icon: LayoutGrid, on: starts(pathname, '/categories', '/collections') },
    { href: '/cart', label: 'Cart', icon: ShoppingBag, on: starts(pathname, '/cart', '/checkout'), badge: summary.itemCount },
    { href: '/orders', label: 'Orders', icon: Receipt, on: starts(pathname, '/orders', '/returns', '/proposals') },
    { href: '/account', label: 'Account', icon: UserRound, on: starts(pathname, '/account', '/user', '/addresses', '/wishlist', '/reviews', '/seller/register') },
  ];
  return (
    <nav aria-label="Main" className="store-tabs fixed inset-x-0 bottom-0 z-40 flex border-t border-st-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map((t) => {
        const Icon = t.icon;
        return (
          <Link key={t.label} href={t.href} aria-current={t.on ? 'page' : undefined} className={`relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium ${t.on ? 'text-st-ink' : 'text-st-slate'}`}>
            <span className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors ${t.on ? 'bg-st-dove' : ''}`}>
              <Icon className="h-[22px] w-[22px]" strokeWidth={t.on ? 2.3 : 1.7} aria-hidden />
              {!!t.badge && t.badge > 0 && (
                <span className="absolute right-1.5 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-st-teal px-1 text-[10px] font-semibold text-white">{t.badge > 99 ? '99+' : t.badge}</span>
              )}
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
