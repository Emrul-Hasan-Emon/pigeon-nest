/**
 * Single source of truth for every storage "folder" (local directory / S3 key prefix)
 * used across the app. Change a value here to rename where that file type is stored.
 */
export const StorageFolders = {
  SELLER_NID: 'sellers/nid',
  SELLER_AVATAR: 'sellers/avatars',
  USER_AVATAR: 'users/avatars',
  PAYMENT_GATEWAY_ICON: 'payment-gateways',
  COLLECTION_IMAGE: 'collections',
  CATEGORY_IMAGE: 'categories',
  BREED_IMAGE: 'breeds',
  BANNER_IMAGE: 'banners',
  PRODUCT_THUMBNAIL: 'products',
  PRODUCT_MEDIA: 'products/media',
  PRODUCT_PARENT: 'products/parents',
  PRODUCT_REVIEW: 'reviews',
  PAYMENT_CLAIM: 'payment-claims',
  COMMISSION_DISBURSEMENT: 'commission-disbursements',
  ORDER_RETURN: 'order-returns',
  ORDER_PAYMENT: 'order-payments',
  ORDER_UPDATE: 'order-updates',
  ORDER_REFUND: 'order-refunds',
} as const;
