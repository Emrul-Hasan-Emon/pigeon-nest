import Link from 'next/link';

/**
 * "Buyer | Seller" switch for the sign-in and register pages. Buyers and sellers have separate accounts and
 * separate pages, so each tab is a link to the matching page; the lit one is the page you are on.
 */
export function AccountTabs({ active, mode }: { active: 'buyer' | 'seller'; mode: 'login' | 'register' }) {
  const tabs = [
    { key: 'buyer', label: 'Buyer', href: mode === 'login' ? '/user/login' : '/user/register' },
    { key: 'seller', label: 'Seller', href: mode === 'login' ? '/seller/login' : '/seller/register' },
  ] as const;
  return (
    <nav aria-label="Account type" className="mb-6 flex w-full gap-1 rounded-full bg-secondary p-1">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? 'page' : undefined}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors ${t.key === active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
