'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';

export const PICK_PAGE_SIZE = 10;

export interface PickItem {
  id: number;
  label: string;
  /** A second, smaller line, e.g. a phone number or an email. */
  hint?: string;
  /** For a tree: how deep the row sits (0 = top). It is shown indented. */
  depth?: number;
  /** What the list row shows when it differs from `label` (a tree row shows only its own name). */
  title?: string;
  /** False for a parent shown only to keep the tree readable (it is greyed but can still be picked). */
  match?: boolean;
}

export interface PickPage {
  items: PickItem[];
  nextCursor: number | null;
}

/**
 * A select box for long lists. It shows the picked item; opening it shows a search box and 10 items,
 * with "Load more" for the rest. `fetchPage` gets the search text and where to continue from.
 */
export function SearchPicker({
  value,
  label,
  onChange,
  fetchPage,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  clearLabel,
  invalid,
  disabled,
}: {
  /** The picked id, or '' for none. */
  value: string;
  /** What to show for the picked id (the list may not hold it on the first page). */
  label: string;
  onChange: (id: string, label: string) => void;
  fetchPage: (search: string, cursor: number | null) => Promise<PickPage>;
  placeholder?: string;
  searchPlaceholder?: string;
  /** When set, the list starts with this "no choice" row, e.g. "No breed". */
  clearLabel?: string;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search);
  const [items, setItems] = useState<PickItem[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const request = useRef(0);

  const load = useCallback(
    async (cursor: number | null) => {
      const mine = ++request.current;
      setLoading(true);
      setFailed(false);
      try {
        const page = await fetchPage(debounced.trim(), cursor);
        if (mine !== request.current) return;
        setItems((cur) => (cursor === null ? page.items : [...cur, ...page.items]));
        setNext(page.nextCursor);
      } catch {
        if (mine === request.current) setFailed(true);
      } finally {
        if (mine === request.current) setLoading(false);
      }
    },
    [fetchPage, debounced],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) void load(null);
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function pick(id: string, text: string) {
    onChange(id, text);
    setOpen(false);
    setSearch('');
  }

  const row = 'block w-full px-3 py-2 text-left text-sm hover:bg-muted';
  return (
    <div ref={box} className="relative mt-1">
      <button
        type="button"
        data-picker
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between rounded-md border bg-card px-3 py-2 text-left text-sm focus:ring-2 focus:ring-ring focus:outline-none disabled:opacity-50 ${invalid ? 'border-destructive' : 'border-input'}`}
      >
        <span className={value ? 'text-foreground' : 'text-muted-foreground'}>{value ? label : placeholder}</span>
        <span aria-hidden className="ml-2 text-xs text-muted-foreground">▾</span>
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full rounded-md border border-border bg-card shadow-lg">
          <div className="border-b border-border p-2">
            <input autoFocus className="w-full rounded-md border border-input px-3 py-1.5 text-sm focus:ring-2 focus:ring-ring focus:outline-none" placeholder={searchPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="max-h-72 overflow-y-auto">
            {clearLabel && !search.trim() && (
              <button type="button" className={`${row} text-muted-foreground`} onClick={() => pick('', '')}>
                {clearLabel}
              </button>
            )}
            {items.map((item) => (
              <button type="button" key={item.id} style={item.depth ? { paddingLeft: 12 + item.depth * 16 } : undefined} className={`${row} ${String(item.id) === value ? 'bg-muted font-medium' : ''}`} onClick={() => pick(String(item.id), item.label)}>
                <span className={`block ${item.match === false ? 'text-muted-foreground' : 'text-foreground'}`}>{item.depth ? '↳ ' : ''}{item.title ?? item.label}</span>
                {item.hint && <span className="block text-xs text-muted-foreground">{item.hint}</span>}
              </button>
            ))}
            {!loading && !failed && items.length === 0 && <p className="px-3 py-3 text-sm text-muted-foreground">Nothing found.</p>}
            {failed && <p className="px-3 py-3 text-sm text-destructive">Could not load. Try again.</p>}
            {loading && <p className="px-3 py-2 text-xs text-muted-foreground">Loading…</p>}
            {!loading && next !== null && (
              <button type="button" className={`${row} text-center font-medium text-primary`} onClick={() => void load(next)}>
                Load more
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
