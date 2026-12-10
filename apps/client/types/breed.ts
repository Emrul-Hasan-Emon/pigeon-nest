export interface Breed {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  parentId: number | null;
  imagePath: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BreedTreeNode extends Breed {
  children: BreedTreeNode[];
}

export interface BreedListResponse {
  results: Breed[];
  nextCursor: number | null;
}

export interface BreedListParams {
  search?: string;
  isActive?: boolean;
  cursor?: number;
  limit?: number;
}

export interface BreedFormValues {
  name: string;
  description: string;
  parentId: number | null;
  sortOrder: number;
  isActive: boolean;
  image: File | null;
}

/** What a dropdown needs. */
export interface BreedOption {
  id: number;
  name: string;
}
