# Buyer Web vs Buyer App — functional parity

Tracks what the Next.js buyer-facing web app (`apps/client/app/(store)`) and the
Flutter buyer app (`apps/buyer_app`) each support, so a future check only needs to
update rows, not rediscover the whole picture. Last verified: 2026-12-11.

Status key: ✅ both · ⚠️ partial/different presentation · ❌ gap (missing on one side)

## Browsing & catalog

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Product listing, search, sort, price range, breed/bloodline/vaccinated filters | ✅ | ✅ | ✅ | |
| Category & collection browsing | ✅ | ✅ | ✅ | |
| Product detail page | ✅ | ✅ | ✅ | |
| Product gallery: video playback | ✅ | ✅ | ✅ | App now parses `media[].type` (`image`/`video`) and plays video items with `video_player`; thumbnail strip shows a play-icon tile for video. |

## Cart & checkout

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Add to cart, multi-seller cart, qty update | ✅ | ✅ | ✅ | |
| Checkout (recipient, address, delivery type, gateway, note) | ✅ | ✅ | ✅ | Field-for-field match |
| Quick "cart with this seller" panel on the seller's page | ✅ | ✅ | ✅ | App's seller detail screen now shows a "Your cart with {seller}" card (item count + subtotal + "View cart") when the buyer has items from that seller, matching web's placement. |
| Payment claim ("I have paid") — proof upload | ✅ (images + PDF, up to 5 files) | ✅ (images + PDF, up to 5 files) | ✅ | App's claim sheet now supports multi-file pick (images + PDF) capped at 5, with per-file remove, matching the server's `files` limit (5, enforced server-side regardless of client). |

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
| Evidence photo cap | 10 files | 10 files | ✅ | App's cap raised from 5 to 10 to match the server's `MAX_ATTACHMENTS`. |
| Return status tracking | ✅ | ✅ | ✅ | |

## Reviews

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Write review (rating, title, comment, up to 5 photos) | ✅ | ✅ | ✅ | Photo-only on both — neither side supports video reviews |
| Edit review: remove a previously uploaded photo | ✅ | ✅ | ✅ | App now has a remove (×) control per existing photo; kept-photo ids are tracked and dropped ids sent as `removeImageIds` on the update PATCH, matching the server's expected shape. |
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
| Pagination ("load more" past the first page) | ✅ | ✅ | ✅ | App now uses the shared `PageListController` pattern with a "Load more questions" button, matching the server's page-number pagination contract. |

## Wishlist

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Add/remove, price-change notices, availability state, add-to-cart from wishlist | ✅ | ✅ | ✅ | |

## Sellers

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Seller list, seller detail with filtered products, seller reviews | ✅ | ✅ | ✅ | |
| Quick cart panel on seller page | ✅ | ✅ | ✅ | See Cart & checkout row above |

## Notifications / push / search history

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| In-app notifications, push, search history | ❌ | ❌ | — | Absent on both sides, not a gap |

## Open gaps (app behind web)

None known. The six gaps found in the 2026-12-10 audit (product video gallery,
payment-claim PDF upload, seller-page quick cart panel, review photo removal,
product Q&A pagination, return evidence photo cap) were all fixed on 2026-12-11.

No app-only features were found — every app screen has a matching web counterpart.

Confirm these are still accurate before relying on this doc — re-check by diffing
`apps/client/app/(store)` against `apps/buyer_app/lib/features`, since either side
may have grown new features since the date above.
