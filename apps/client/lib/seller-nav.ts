import type { LucideIcon } from 'lucide-react';
import { Banknote, CircleHelp, Coins, CreditCard, HandCoins, FileText, Heart, House, Landmark, LineChart, MailCheck, MessageCircleQuestion, Package, ReceiptText, RotateCcw, Star, UserRound } from 'lucide-react';

// One flat list, always open: nothing to expand or hunt for. Each place has its own colour and icon so it is
// recognised by sight, and a thin line separates the daily work from people, money and the account.
export const GROUPS = [
  { items: [{ key: 'dashboard', href: '/seller/dashboard', label: 'Home', icon: House, tile: 'bg-emerald-400/20 text-emerald-300' }] },
  {
    items: [
      { key: 'orders', href: '/seller/orders', label: 'Orders', icon: ReceiptText, tile: 'bg-amber-400/20 text-amber-300' },
      { key: 'products', href: '/seller/products', label: 'My products', icon: Package, tile: 'bg-sky-400/20 text-sky-300' },
      { key: 'payments', href: '/seller/payments', label: 'Payments', icon: CreditCard, tile: 'bg-teal-400/20 text-teal-300' },
      { key: 'payment-claims', href: '/seller/payment-claims', label: 'Paid requests', icon: MailCheck, tile: 'bg-lime-400/20 text-lime-300' },
      { key: 'payment-accounts', href: '/seller/payment-accounts', label: 'Payment accounts', icon: Landmark, tile: 'bg-sky-400/20 text-sky-300' },
      { key: 'returns', href: '/seller/returns', label: 'Returns', icon: RotateCcw, tile: 'bg-rose-400/20 text-rose-300' },
      { key: 'refunds', href: '/seller/refunds', label: 'Refunds', icon: Banknote, tile: 'bg-orange-400/20 text-orange-300' },
      { key: 'offers', href: '/seller/offers', label: 'Price offers', icon: HandCoins, tile: 'bg-violet-400/25 text-violet-300' },
    ],
  },
  {
    items: [
      { key: 'questions', href: '/seller/questions', label: 'Questions', icon: MessageCircleQuestion, tile: 'bg-cyan-400/20 text-cyan-300' },
      { key: 'reviews', href: '/seller/reviews', label: 'Reviews', icon: Star, tile: 'bg-amber-400/20 text-amber-300' },
      { key: 'wishlist', href: '/seller/wishlist', label: 'Wishlist', icon: Heart, tile: 'bg-rose-400/20 text-rose-300' },
    ],
  },
  {
    items: [
      { key: 'reports', href: '/seller/reports', label: 'Reports', icon: LineChart, tile: 'bg-indigo-400/20 text-indigo-300' },
      { key: 'statements', href: '/seller/statements', label: 'Statements', icon: FileText, tile: 'bg-fuchsia-400/20 text-fuchsia-300' },
      { key: 'commission', href: '/seller/commission', label: 'System commission', icon: Coins, tile: 'bg-yellow-400/20 text-yellow-300' },
    ],
  },
  {
    items: [
      { key: 'profile', href: '/seller/profile', label: 'My profile', icon: UserRound, tile: 'bg-slate-400/25 text-slate-200' },
      { key: 'dashboard-guide', href: '/seller/help', label: 'Help', icon: CircleHelp, tile: 'bg-slate-400/25 text-slate-200' },
    ],
  },
] as const;

export type NavKey = (typeof GROUPS)[number]['items'][number]['key'];

/** Every menu item with its label, for places that only need the name of a section. */
export const NAV_LABEL: Record<string, string> = Object.fromEntries(GROUPS.flatMap((g) => g.items.map((i) => [i.key, i.label])));

export interface NavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  tile: string;
}

/** Every menu item in one flat list. */
export const NAV_ITEMS: NavItem[] = GROUPS.flatMap((g) => g.items as readonly NavItem[]);
