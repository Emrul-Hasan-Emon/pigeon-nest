import {
  buildMediaForm,
  createProduct,
  removeSkuParent,
  saveSkuParent,
  getProduct,
  copyProduct,
  updateProduct,
  updateProductMediaFiles,
  type CreateProductPayload,
  type ProductMediaFilesPayload,
  type SkuParentPayload,
  type UpdateProductPayload,
} from '@/lib/api/products';
import { pickCategories } from '@/lib/api/categories';
import { pickCollections } from '@/lib/api/collections';
import { pickBreeds } from '@/lib/api/breeds';
import type { PickPage } from '@/components/ui/search-picker';
import { listAttributes } from '@/lib/api/attributes';
import {
  createMyProduct,
  getMyProduct,
  listSellerAttributes,
  pickSellerBreeds,
  pickSellerCategories,
  pickSellerCollections,
  removeMyProductParent,
  saveMyProductParent,
  copyMyProduct,
  updateMyProduct,
  updateMyProductMediaFiles,
} from '@/lib/api/seller-products';
import type { Product } from '@/types/product';
import type { Attribute } from '@/types/attribute';

/**
 * The product forms are shared by the admin and the seller portal. A portal
 * says which API to call, where the pages live, and which fields exist.
 */
export interface ProductPortal {
  kind: 'admin' | 'seller';
  /** Page prefix, e.g. /admin/catalog/products */
  basePath: string;
  /** Where a product is edited. */
  editPath(id: number): string;
  /** Where a product is shown after it is created. */
  afterCreatePath(id: number): string;
  get(id: number): Promise<Product>;
  create(payload: CreateProductPayload): Promise<Product>;
  update(id: number, payload: UpdateProductPayload): Promise<Product>;
  /** A switched-off copy of a product. */
  copy(id: number): Promise<Product>;
  updateMedia(id: number, payload: ProductMediaFilesPayload): Promise<Product>;
  /** One page of categories for the search picker: the text to look for, and where the last page stopped. */
  categories(search: string, cursor: number | null): Promise<PickPage>;
  breeds(search: string, cursor: number | null): Promise<PickPage>;
  collections(search: string, cursor: number | null): Promise<PickPage>;
  attributes(): Promise<Attribute[]>;
  /** Adds or changes the father or mother of one option. Answers with the whole product. */
  saveParent(productId: number, skuId: number, role: 'sire' | 'dam', payload: SkuParentPayload): Promise<Product>;
  removeParent(productId: number, skuId: number, role: 'sire' | 'dam'): Promise<Product>;
}

export const adminProductPortal: ProductPortal = {
  kind: 'admin',
  basePath: '/admin/catalog/products',
  editPath: (id) => `/admin/catalog/products/${id}/edit`,
  afterCreatePath: (id) => `/admin/catalog/products/${id}`,
  get: getProduct,
  create: createProduct,
  update: updateProduct,
  copy: copyProduct,
  updateMedia: updateProductMediaFiles,
  categories: pickCategories,
  breeds: pickBreeds,
  collections: pickCollections,
  attributes: () => listAttributes({ isActive: true, limit: 100 }).then((r) => r.results),
  saveParent: saveSkuParent,
  removeParent: removeSkuParent,
};

export const sellerProductPortal: ProductPortal = {
  kind: 'seller',
  basePath: '/seller/products',
  editPath: (id) => `/seller/products/${id}/edit`,
  afterCreatePath: (id) => `/seller/products/${id}`,
  get: getMyProduct,
  create: createMyProduct,
  update: updateMyProduct,
  copy: copyMyProduct,
  updateMedia: updateMyProductMediaFiles,
  categories: pickSellerCategories,
  breeds: pickSellerBreeds,
  collections: pickSellerCollections,
  attributes: () => listSellerAttributes().then((r) => r.results),
  saveParent: saveMyProductParent,
  removeParent: removeMyProductParent,
};

export { buildMediaForm };
