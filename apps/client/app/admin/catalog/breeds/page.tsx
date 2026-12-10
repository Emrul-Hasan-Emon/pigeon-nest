'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BreedTable } from '@/components/admin/catalog/breeds/breed-table';
import { useToast } from '@/components/ui/toast';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { flattenBreedTree } from '@/lib/breed-tree';
import { deleteBreed, getBreedTree, listBreeds, updateBreed } from '@/lib/api/breeds';
import { ApiError, ConflictApiError, NotFoundApiError } from '@/lib/api/http';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { Breed, BreedTreeNode } from '@/types/breed';
import { LoadingBlock } from '@/components/ui/skeleton';

const PAGE_SIZE = 20;

type ActiveFilter = 'all' | 'active' | 'inactive';

export default function AdminBreedsPage() {
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all');
  const [parentFilter, setParentFilter] = useState('');

  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [tree, setTree] = useState<BreedTreeNode[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Breed | null>(null);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);

  const parentOptions = useMemo(() => flattenBreedTree(tree), [tree]);

  const visibleBreeds = useMemo(() => {
    if (parentFilter === '') return breeds;
    if (parentFilter === 'root') return breeds.filter((c) => c.parentId === null);
    return breeds.filter((c) => c.parentId === Number(parentFilter));
  }, [breeds, parentFilter]);

  const fetchFirstPage = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listBreeds({
        search: debouncedSearch || undefined,
        isActive:
          activeFilter === 'all' ? undefined : activeFilter === 'active',
        limit: PAGE_SIZE,
      });
      setBreeds(response.results);
      setNextCursor(response.nextCursor);
    } catch {
      showToast('Failed to load breeds.', 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, activeFilter, showToast]);

  const fetchTree = useCallback(async () => {
    try {
      const nextTree = await getBreedTree();
      setTree(nextTree);
    } catch {
      showToast('Failed to load breed tree.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    // Data fetch on mount/filter change — setState happens inside the async
    // function after the request resolves, not synchronously in the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchFirstPage();
  }, [fetchFirstPage]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTree();
  }, [fetchTree]);

  async function handleLoadMore() {
    if (nextCursor === null) return;
    setLoadingMore(true);
    try {
      const response = await listBreeds({
        search: debouncedSearch || undefined,
        isActive:
          activeFilter === 'all' ? undefined : activeFilter === 'active',
        cursor: nextCursor,
        limit: PAGE_SIZE,
      });
      setBreeds((current) => [...current, ...response.results]);
      setNextCursor(response.nextCursor);
    } catch {
      showToast('Failed to load more breeds.', 'error');
    } finally {
      setLoadingMore(false);
    }
  }

  function removeRow(id: number) {
    setBreeds((current) => current.filter((breed) => breed.id !== id));
  }

  function replaceRow(breed: Breed) {
    setBreeds((current) =>
      current.map((row) => (row.id === breed.id ? breed : row)),
    );
  }

  async function handleToggleActive(breed: Breed) {
    try {
      const updated = await updateBreed(breed.id, {
        isActive: !breed.isActive,
      });
      replaceRow(updated);
    } catch (error) {
      if (error instanceof NotFoundApiError) {
        removeRow(breed.id);
        showToast('That breed no longer exists.', 'error');
        return;
      }
      showToast(
        error instanceof ApiError ? error.message : 'Failed to update status.',
        'error',
      );
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteBreed(pendingDelete.id);
      removeRow(pendingDelete.id);
      void fetchTree();
      showToast('Breed deleted.', 'success');
      setPendingDelete(null);
    } catch (error) {
      if (error instanceof NotFoundApiError) {
        removeRow(pendingDelete.id);
        showToast('That breed no longer exists.', 'error');
        setPendingDelete(null);
        return;
      }
      if (error instanceof ConflictApiError) {
        setConflictMessage(error.message);
        return;
      }
      showToast(error instanceof ApiError ? error.message : 'Failed to delete breed.', 'error');
    }
  }

  async function handleDeactivateInstead() {
    if (!pendingDelete) return;
    await handleToggleActive(pendingDelete);
    showToast('Breed deactivated instead.', 'success');
    setPendingDelete(null);
    setConflictMessage(null);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Breeds</h1>
        <Link
          href="/admin/catalog/breeds/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Add breed
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search by name…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-64 rounded-md border border-input bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
        />
        <select
          value={activeFilter}
          onChange={(event) => setActiveFilter(event.target.value as ActiveFilter)}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={parentFilter}
          onChange={(event) => setParentFilter(event.target.value)}
          className="rounded-md border border-input bg-card px-3 py-2 text-sm focus:ring-2 focus:ring-ring focus:outline-none"
        >
          <option value="">All parents</option>
          <option value="root">Root only</option>
          {parentOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {'—'.repeat(option.depth)} {option.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingBlock />
      ) : (
        <BreedTable
          breeds={visibleBreeds}
          tree={tree}
          onToggleActive={handleToggleActive}
          onDelete={(breed) => setPendingDelete(breed)}
        />
      )}
      {parentFilter !== '' && (
        <p className="mt-2 text-xs text-muted-foreground">
          Parent filter applies to the currently loaded rows only.
        </p>
      )}

      {!loading && nextCursor !== null && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      {pendingDelete && !conflictMessage && (
        <ConfirmDialog
          title="Delete breed"
          description={`Delete "${pendingDelete.name}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onClose={() => setPendingDelete(null)}
        />
      )}

      {pendingDelete && conflictMessage && (
        <ConfirmDialog
          title="Can't delete breed"
          description={conflictMessage}
          confirmLabel="Close"
          confirmVariant="primary"
          secondaryLabel="Deactivate instead"
          onSecondary={handleDeactivateInstead}
          onConfirm={() => {
            setPendingDelete(null);
            setConflictMessage(null);
          }}
          onClose={() => {
            setPendingDelete(null);
            setConflictMessage(null);
          }}
        />
      )}
    </div>
  );
}
