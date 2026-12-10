import { http } from './http';
import { ENDPOINTS } from '../endpoints';
import type {
  Breed,
  BreedListParams,
  BreedListResponse,
  BreedTreeNode,
  BreedOption,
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

/** Every active breed, for a dropdown. */
export function listBreedOptions(): Promise<BreedOption[]> {
  return http
    .get<BreedListResponse>(ENDPOINTS.admin.breeds.list, { isActive: true, limit: 100 })
    .then((r) => [...r.results].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)).map(({ id, name }) => ({ id, name })));
}
