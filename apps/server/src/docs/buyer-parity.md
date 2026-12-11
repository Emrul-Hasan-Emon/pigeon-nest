# Buyer Web vs Buyer App — functional parity

Tracks what the Next.js buyer-facing web app (`apps/client/app/(store)`) and the
Flutter buyer app (`apps/buyer_app`) each support, so a future check only needs to
update rows, not rediscover the whole picture. Last verified: 2026-12-10.

Status key: ✅ both · ⚠️ partial/different presentation · ❌ gap (missing on one side)

## Browsing & catalog

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Product listing, search, sort, price range, breed/bloodline/vaccinated filters | ✅ | ✅ | ✅ | |
| Category & collection browsing | ✅ | ✅ | ✅ | |
| Product detail page | ✅ | ✅ | ✅ | |
| Product gallery: video playback | ✅ | ❌ | ❌ | `ProductMedia` model in the app has no `type` field at all — video gallery items would render as a broken image. Web: `apps/client/components/store/product-detail.tsx`. App: `apps/buyer_app/lib/features/catalog/data/storefront_models.dart`, `product_detail_screen.dart` |

## Cart & checkout

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Add to cart, multi-seller cart, qty update | ✅ | ✅ | ✅ | |
| Checkout (recipient, address, delivery type, gateway, note) | ✅ | ✅ | ✅ | Field-for-field match |
| Quick "cart with this seller" panel on the seller's page | ✅ | ❌ | ❌ | App's seller detail screen has no cart affordance at all — buyer must leave the page and use the Cart tab. Web: `seller-cart-panel.tsx` |
| Payment claim ("I have paid") — proof upload | ✅ (images + PDF, up to 5 files) | ⚠️ (images only, one at a time) | ❌ | App's claim sheet has no document/PDF support |

## Order management

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Order list, order detail, status timeline, balance due | ✅ | ✅ | ✅ | |
| Guest order tracking (order # + phone) | ✅ | ✅ | ✅ | |
| Reorder / "buy again" | ❌ | ❌ | — | Absent on both sides, not a gap |

## Returns & refunds

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Request return (full order or items, reason, evidence photos) | ✅ | ✅ | ✅ | |
| Evidence photo cap | 10 files | 5 files | ⚠️ | Worth aligning — minor, not a missing feature |
| Return status tracking | ✅ | ✅ | ✅ | |

## Reviews

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Write review (rating, title, comment, up to 5 photos) | ✅ | ✅ | ✅ | Photo-only on both — neither side supports video reviews |
| Edit review: remove a previously uploaded photo | ✅ | ❌ | ❌ | App can only add new photos when editing, no remove control |
| View seller/product reviews | ✅ | ✅ | ✅ | |

## Profile, account, auth

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Login, register, profile edit, change password | ✅ | ✅ | ✅ | |
| Forgot/reset password | ❌ | ❌ | — | Absent on both sides, not a gap |
| Account deletion | ❌ | ❌ | — | Absent on both sides, not a gap |
| Saved addresses (CRUD, default) | ✅ | ✅ | ✅ | |

## Offers / price proposals (bidding)

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Make offer, counter-offer, accept/reject/cancel, history | ✅ | ✅ | ✅ | |

## Product Q&A

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Ask a question, view answers | ✅ | ✅ | ✅ | |
| Pagination ("load more" past the first page) | ✅ | ❌ | ❌ | App only ever fetches page 1, no load-more |

## Wishlist

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Add/remove, price-change notices, availability state, add-to-cart from wishlist | ✅ | ✅ | ✅ | |

## Sellers

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Seller list, seller detail with filtered products, seller reviews | ✅ | ✅ | ✅ | |
| Quick cart panel on seller page | ✅ | ❌ | ❌ | Same gap as listed under Cart & checkout |

## Notifications / push / search history

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| In-app notifications, push, search history | ❌ | ❌ | — | Absent on both sides, not a gap |

## Open gaps (app behind web) — in priority order

1. **Product video gallery** — app can't play product videos at all (model doesn't parse media type).
2. **Payment claim proof** — app has no PDF/document upload for "I have paid" proof, photos only.
3. **Seller-page quick cart panel** — app has no equivalent, adds an extra navigation step.
4. **Review photo removal while editing** — app can't remove a previously uploaded review photo.
5. **Product Q&A pagination** — app shows only the first page of questions.
6. **Return evidence photo cap** — app allows 5 vs. web's 10 (minor).

No app-only features were found — every app screen has a matching web counterpart.

Confirm these are still accurate before relying on this doc — re-check by diffing
`apps/client/app/(store)` against `apps/buyer_app/lib/features`, since either side
may have grown new features since the date above.
