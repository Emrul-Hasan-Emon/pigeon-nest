'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BreedForm } from '@/components/admin/catalog/breeds/breed-form';
import { getBreedTree } from '@/lib/api/breeds';
import { findBreedNode } from '@/lib/breed-tree';
import { useToast } from '@/components/ui/toast';
import type { Breed } from '@/types/breed';
import { LoadingBlock } from '@/components/ui/skeleton';
import { useBreadcrumbTitle } from '@/components/ui/breadcrumbs';

export default function EditBreedPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [breed, setBreed] = useState<Breed | null>(null);
  useBreadcrumbTitle(breed?.name);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBreedTree()
      .then((tree) => {
        const found = findBreedNode(tree, Number(params.id));
        if (!found) {
          showToast('That breed no longer exists.', 'error');
          router.replace('/admin/catalog/breeds');
          return;
        }
        setBreed(found);
      })
      .catch(() => {
        showToast('Failed to load breed.', 'error');
        router.replace('/admin/catalog/breeds');
      })
      .finally(() => setLoading(false));
  }, [params.id, router, showToast]);

  if (loading) {
    return <LoadingBlock />;
  }
  if (!breed) return null;

  return <BreedForm breed={breed} />;
}
