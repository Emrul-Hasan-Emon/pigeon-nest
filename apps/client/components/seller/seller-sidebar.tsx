'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bird, CircleHelp } from 'lucide-react';
import { GROUPS, type NavKey } from '@/lib/seller-nav';
import { getSellerProposalSummary } from '@/lib/api/proposals';
import { listSellerReturns } from '@/lib/api/returns';
import { getRefundSummary } from '@/lib/api/refunds';
import { ArrowLeft } from 'lucide-react';
import { listHelpTopics } from '@/lib/api/seller-help';
import { helpIcon } from '@/lib/seller-help/icons';
import type { HelpTopicSummary } from '@/lib/seller-help/types';


/**
 * Left navigation of the seller portal. Pages using it add `pl-56` to their
 * outer wrapper so the content sits beside the fixed bar.
 */
/** Which menu item a page belongs to, from its address: /seller/orders/12 is "orders". */
function activeFor(pathname: string): NavKey | undefined {
  const [, , section] = pathname.split('/');
  if (section === 'help') return 'dashboard-guide';
  if (section === 'dashboard') return 'dashboard';
  const keys: readonly string[] = GROUPS.flatMap((g) => g.items.map((i) => i.key));
  return keys.includes(section) ? (section as NavKey) : undefined;
}

export function SellerSidebar({ active: given }: { active?: NavKey }) {
  const pathname = usePathname();
  const active = given ?? activeFor(pathname);
  const [awaiting, setAwaiting] = useState(0);
  const [returnsWaiting, setReturnsWaiting] = useState(0);
  const [refundsWaiting, setRefundsWaiting] = useState(0);
  const [helpTopics, setHelpTopics] = useState<HelpTopicSummary[] | null>(null);
  const inHelp = pathname.startsWith('/seller/help');
  useEffect(() => {
    if (!inHelp || helpTopics) return;
    let live = true;
    listHelpTopics()
      .then((t) => live && setHelpTopics(t))
      .catch(() => live && setHelpTopics([]));
    return () => {
      live = false;
    };
  }, [inHelp, helpTopics]);
  useEffect(() => {
    let live = true;
    getRefundSummary('seller')
      .then((s) => live && setRefundsWaiting(s.needsToRefund + s.processing))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    let live = true;
    const load = () => getSellerProposalSummary().then((s) => live && setAwaiting(s.awaitingYou)).catch(() => undefined);
    load();
    // the offers page fires this after an answer so the badge does not wait for a reload
    window.addEventListener('seller-offers-changed', load);
    return () => {
      live = false;
      window.removeEventListener('seller-offers-changed', load);
    };
  }, []);

  useEffect(() => {
    let live = true;
    const load = () =>
      listSellerReturns({ status: 'return_requested', pageSize: 1 })
        .then((r) => live && setReturnsWaiting(r.total))
        .catch(() => undefined);
    load();
    // the returns pages fire this after a decision so the badge does not wait for a reload
    window.addEventListener('seller-returns-changed', load);
    return () => {
      live = false;
      window.removeEventListener('seller-returns-changed', load);
    };
  }, []);


  if (inHelp) {
    const current = pathname.split('/')[3];
    return (
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col md:flex bg-topbar text-topbar-foreground">
        <div className="flex h-16 shrink-0 items-center gap-3 px-5">
          <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sheen-a to-sheen-b text-white">
            <CircleHelp className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="leading-tight">
            <span className="block font-[family-name:var(--font-serif)] text-lg font-semibold tracking-tight">Help</span>
            <span className="block text-xs text-topbar-foreground/55">How to use each part</span>
          </span>
        </div>
        <nav aria-label="Help topics" className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 pt-3">
          <Link href="/seller/dashboard" className="mb-3 flex items-center gap-3 rounded-xl border border-white/15 px-3 py-2 text-base font-medium text-topbar-foreground/90 hover:bg-white/[0.07]">
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            Back to my shop
          </Link>
          <div className="space-y-1">
            {helpTopics === null && <p className="px-3 py-2 text-sm text-topbar-foreground/60">Loading…</p>}
            {helpTopics?.length === 0 && <p className="px-3 py-2 text-sm text-topbar-foreground/60">Help could not be loaded.</p>}
            {(helpTopics ?? []).map((t) => {
              const Icon = helpIcon(t.icon);
              const on = t.slug === (current ?? helpTopics?.[0]?.slug);
              return (
                <Link key={t.slug} href={`/seller/help/${t.slug}`} aria-current={on ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-base font-medium transition-colors ${on ? 'bg-white text-topbar shadow-sm' : 'text-topbar-foreground/85 hover:bg-white/[0.07] hover:text-white'}`}>
                  <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${on ? 'bg-topbar text-white' : 'bg-slate-400/25 text-slate-200'}`}>
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  {t.title}
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>
    );
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col md:flex bg-topbar text-topbar-foreground">
      <div className="flex h-16 shrink-0 items-center gap-3 px-5">
        <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sheen-a to-sheen-b text-white shadow-[0_4px_14px_-4px_rgb(122_91_208/0.7)]">
          <Bird className="h-5 w-5" strokeWidth={2} />
        </span>
        <span className="leading-tight">
          <span className="block font-[family-name:var(--font-serif)] text-lg font-semibold tracking-tight">The Pigeon Market</span>
          <span className="block text-xs text-topbar-foreground/55">Seller portal</span>
        </span>
      </div>
      <nav aria-label="Seller" className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 pt-3">
        {GROUPS.map((group, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-3 border-t border-white/10 pt-3' : ''}>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const on = item.key === active;
                const waiting = item.key === 'returns' ? returnsWaiting : item.key === 'offers' ? awaiting : item.key === 'refunds' ? refundsWaiting : 0;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={on ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-base font-medium transition-colors ${
                      on ? 'bg-white text-topbar shadow-sm' : 'text-topbar-foreground/85 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${on ? 'bg-topbar text-white' : item.tile}`}>
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                    </span>
                    {item.label}
                    {waiting > 0 && (
                      <span aria-label={`${waiting} waiting`} className="ml-auto grid min-w-6 place-items-center rounded-full bg-amber-500 px-1.5 text-sm font-bold leading-6 text-white">{waiting}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
