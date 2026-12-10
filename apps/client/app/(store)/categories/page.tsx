'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { getCategoryTree } from '@/lib/api/storefront';
import type { CategoryNode } from '@/types/storefront';

// The Categories tab on a phone (same idea as the buyer app): every category, each one opening to its sub-categories.
function Branch({ node, depth }: { node: CategoryNode; depth: number }) {
  const kids = node.children ?? [];
  if (kids.length === 0) {
    return (
      <Link href={`/categories/${node.slug}`} className="flex min-h-12 items-center border-b border-st-line px-4 py-3 text-base text-st-ink last:border-b-0" style={{ paddingLeft: 16 + depth * 16 }}>
        {node.name}
      </Link>
    );
  }
  return (
    <details className="group border-b border-st-line last:border-b-0">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 py-3 text-base font-medium text-st-ink [&::-webkit-details-marker]:hidden" style={{ paddingLeft: 16 + depth * 16 }}>
        {node.name}
        <ChevronDown className="h-5 w-5 text-st-slate transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="bg-st-dove/60">
        <Link href={`/categories/${node.slug}`} className="flex min-h-12 items-center border-b border-st-line px-4 py-3 text-base font-semibold text-st-teal" style={{ paddingLeft: 32 + depth * 16 }}>
          All in {node.name}
        </Link>
        {kids.map((c) => (
          <Branch key={c.id} node={c} depth={depth + 1} />
        ))}
      </div>
    </details>
  );
}

export default function CategoriesPage() {
  const [roots, setRoots] = useState<CategoryNode[] | null>(null);
  useEffect(() => {
    document.title = 'Categories | The Pigeon Market';
    getCategoryTree().then(setRoots).catch(() => setRoots([]));
  }, []);
  return (
    <div className="mx-auto max-w-2xl px-4 py-5 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-st-ink">Categories</h1>
      <div className="mt-4 flex gap-2">
        <Link href="/products" className="flex-1 rounded-full bg-st-ink px-4 py-3 text-center text-sm font-semibold text-white">All products</Link>
        <Link href="/sellers" className="flex-1 rounded-full border border-st-line bg-white px-4 py-3 text-center text-sm font-semibold text-st-ink">Sellers</Link>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-st-line bg-white">
        {roots === null && <p className="px-4 py-6 text-sm text-st-slate">Loading…</p>}
        {roots?.length === 0 && <p className="px-4 py-6 text-sm text-st-slate">No categories yet.</p>}
        {roots?.map((c) => <Branch key={c.id} node={c} depth={0} />)}
      </div>
    </div>
  );
}
