'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, HandCoins, Heart, MapPin, PackageSearch, Receipt, RotateCcw, Star, Store, UserRound, LogOut, LayoutGrid, Truck } from 'lucide-react';
import { clearUserToken, getUserToken } from '@/lib/auth/user-token';

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> };

// The Account tab on a phone (same idea as the buyer app's Account screen): every place that a computer
// shows in the header or the footer, in one list.
const SHOPPING: Item[] = [
  { href: '/orders', label: 'Your orders', icon: Receipt },
  { href: '/proposals', label: 'Your offers', icon: HandCoins },
  { href: '/returns', label: 'Your returns', icon: RotateCcw },
  { href: '/reviews', label: 'Your reviews', icon: Star },
  { href: '/wishlist', label: 'Your wishlist', icon: Heart },
  { href: '/addresses', label: 'Your addresses', icon: MapPin },
];
const BROWSE: Item[] = [
  { href: '/orders/track', label: 'Track an order', icon: Truck },
  { href: '/products', label: 'All products', icon: PackageSearch },
  { href: '/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/sellers', label: 'Sellers', icon: Store },
];
const SELL: Item[] = [
  { href: '/seller/register', label: 'Sell on The Pigeon Market', icon: Store },
  { href: '/seller/login', label: 'Seller sign in', icon: UserRound },
];

function Group({ title, items }: { title: string; items: Item[] }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-st-slate">{title}</h2>
      <div className="overflow-hidden rounded-2xl border border-st-line bg-white">
        {items.map((i) => {
          const Icon = i.icon;
          return (
            <Link key={i.href} href={i.href} className="flex min-h-14 items-center gap-3 border-b border-st-line px-4 py-3 last:border-b-0 active:bg-st-dove">
              <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-st-dove text-st-ink">
                <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
              </span>
              <span className="flex-1 text-base font-medium text-st-ink">{i.label}</span>
              <ChevronRight className="h-5 w-5 text-st-slate" aria-hidden />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    document.title = 'Account | The Pigeon Market';
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSignedIn(!!getUserToken());
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-5 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-st-ink">Account</h1>

      {signedIn === false && (
        <div className="rounded-2xl border border-st-line bg-white p-4">
          <p className="text-base font-semibold text-st-ink">Sign in to see your orders, offers and saved birds.</p>
          <div className="mt-3 flex gap-2">
            <Link href="/user/login" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-st-ink px-4 text-sm font-semibold text-white">Sign in</Link>
            <Link href="/user/register" className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-st-line px-4 text-sm font-semibold text-st-ink">Create account</Link>
          </div>
        </div>
      )}
      {signedIn && <Group title="Me" items={[{ href: '/user/profile', label: 'My profile', icon: UserRound }]} />}

      <Group title="Shopping" items={SHOPPING} />
      <Group title="Browse" items={BROWSE} />
      <Group title="Sell" items={SELL} />

      {signedIn && (
        <button
          type="button"
          onClick={() => {
            clearUserToken();
            router.replace('/user/login');
          }}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-st-line bg-white text-base font-semibold text-destructive active:bg-st-dove"
        >
          <LogOut className="h-5 w-5" aria-hidden />
          Sign out
        </button>
      )}
    </div>
  );
}
