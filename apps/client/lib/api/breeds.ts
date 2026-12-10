import { http } from './http';
import { PICK_PAGE_SIZE, type PickPage } from '@/components/ui/search-picker';
import { ENDPOINTS } from '../endpoints';
import type {
  Breed,
  BreedListParams,
  BreedListResponse,
  BreedTreeNode,
} from '@/types/breed';

export interface BreedWritePayload {
  name?: string;
  description?: string | null;
  parentId?: number | null;
  sortOrder?: number;
  isActive?: boolean;
  image?: File | null;
}

function buildBody(payload: BreedWritePayload): FormData | Record<string, unknown> {
  if (payload.image) {
    const form = new FormData();
    if (payload.name !== undefined) form.set('name', payload.name);
    if (payload.description !== undefined) {
      form.set('description', payload.description ?? '');
    }
    if (payload.parentId !== undefined) {
      form.set('parentId', payload.parentId === null ? '' : String(payload.parentId));
    }
    if (payload.sortOrder !== undefined) form.set('sortOrder', String(payload.sortOrder));
    if (payload.isActive !== undefined) form.set('isActive', String(payload.isActive));
    form.set('image', payload.image);
    return form;
  }

  const json: Record<string, unknown> = {};
  if (payload.name !== undefined) json.name = payload.name;
  if (payload.description !== undefined) json.description = payload.description;
  if (payload.parentId !== undefined) json.parentId = payload.parentId;
  if (payload.sortOrder !== undefined) json.sortOrder = payload.sortOrder;
  if (payload.isActive !== undefined) json.isActive = payload.isActive;
  return json;
}

export function listBreeds(params: BreedListParams) {
  return http.get<BreedListResponse>(ENDPOINTS.admin.breeds.list, { ...params });
}

export function createBreed(payload: BreedWritePayload) {
  return http.post<Breed>(ENDPOINTS.admin.breeds.list, buildBody(payload));
}

export function updateBreed(id: number, payload: BreedWritePayload) {
  return http.patch<Breed>(ENDPOINTS.admin.breeds.detail(id), buildBody(payload));
}

export function deleteBreed(id: number) {
  return http.delete<void>(ENDPOINTS.admin.breeds.detail(id));
}

export function getBreedTree(breedName?: string) {
  return http.get<BreedTreeNode[]>(ENDPOINTS.admin.breeds.tree, { breedName });
}

/** Active breeds for the product form's search picker. */
export function pickBreeds(search: string, cursor: number | null): Promise<PickPage> {
  return http
    .get<{ results: { id: number; name: string }[]; nextCursor: number | null }>(ENDPOINTS.admin.breeds.options, { search: search || undefined, cursor: cursor ?? undefined, limit: PICK_PAGE_SIZE })
    .then((r) => ({ items: r.results.map((b) => ({ id: b.id, label: b.name })), nextCursor: r.nextCursor }));
}
