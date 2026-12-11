# Seller Web vs Seller App — functional parity

Tracks what the Next.js seller web portal (`apps/client/app/seller`) and the Flutter
seller app (`apps/seller_app`) each support, so a future check only needs to update
rows, not rediscover the whole picture. Last verified: 2026-12-10.

Status key: ✅ both · ⚠️ partial/different presentation · ❌ gap (missing on one side)

## Orders

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Order list, status/payment-status filter | ✅ | ✅ | ✅ | |
| Filter: order #, customer search | ✅ | ✅ | ✅ | |
| Filter: gateway, delivery type, country, amount range, date range | ✅ | ✅ | ✅ | Added to app this cycle (`orders_screen.dart`, `order_api.dart`) |
| Create order (pick customer, SKUs, address, delivery, gateway) | ✅ | ✅ | ✅ | |
| Bulk status update | ✅ | ✅ | ✅ | |
| Order detail: items, totals, customer/delivery, payments, updates, history | ✅ | ✅ | ✅ | |
| Order detail: inline returns/refunds/paid-requests panels | ✅ | ✅ | ✅ | Added to app this cycle (`order_detail_screen.dart`) — summary rows, tap through to full return/refund screen |
| Record a payment (with attachments) | ✅ | ✅ | ✅ | Both accept photo/video/document proof |
| Reverse a payment | ✅ | ✅ | ✅ | |
| Post an order update (message + attachments) | ✅ | ✅ | ✅ | Both accept photo/video/document attachments |
| Invoice / packing slip export | ✅ (browser print/download) | ✅ (on-device PDF + native share sheet) | ⚠️ | Platform-appropriate export mechanism, not a gap |
| List pagination | ✅ (paged "load more") | ✅ (infinite scroll) | ⚠️ | Platform-appropriate convention, not a gap |

## Payments

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Payment list, status filter, order-number search | ✅ | ✅ | ✅ | |
| Filter: gateway, customer search, transaction ID, amount range, has-proof, reversed, date ranges (added/received) | ✅ | ✅ | ✅ | Added to app this cycle (`payments_screen.dart`, `payments_api.dart`) |
| Payment detail (history, attachments) | ✅ | ✅ | ✅ | |

## Payment claims ("I have paid" requests)

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Claims list, status filter | ✅ | ✅ | ✅ | |
| Confirm / reject a claim | ✅ | ✅ | ✅ | |
| Claim shown inline on its order's detail page | ✅ | ✅ | ✅ | Added to app this cycle |

## Returns & refunds

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Returns list, status filter, search | ✅ | ✅ | ✅ | |
| Filter: scope (whole order vs. items) | ✅ | ✅ | ✅ | Added to app this cycle (`returns_screen.dart`, `returns_api.dart`) |
| Return detail, accept/reject/processing steps | ✅ | ✅ | ✅ | |
| "Returning money" step with proof (photo/video/document) | ✅ | ✅ | ✅ | |
| Refunds list, status filter | ✅ | ✅ | ✅ | |
| Refund detail, change status, proof uploads | ✅ | ✅ | ✅ | Proof accepts photo/video/document on both |
| Return/refund shown inline on their order's detail page | ✅ | ✅ | ✅ | Added to app this cycle |

## Products & catalog

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Product list, create/edit, SKU editor | ✅ | ✅ | ✅ | |
| Product gallery: photo uploads | ✅ | ✅ | ✅ | |
| Product gallery: video uploads | ✅ | ✅ | ✅ | Fixed this cycle — app gallery picker now accepts mixed photo/video (`product_pictures_screen.dart`) |

## Uploads — general file-validation rules

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Server-driven size/format limits (no hardcoded client limit) | ✅ | ✅ | ✅ | `GET /config/upload-limits`, shared across server + all 3 clients |
| Per-field size overrides (e.g. a specific upload type gets its own limit) | ✅ | ✅ | ✅ | `FileSizeOverrides` in `shared/validation/file-validation.constant.ts` |
| Oversize-file validation message (shows actual vs. allowed size) | ✅ | ✅ | ✅ | |
| Document attachments where the server allows them (not just photos) | ✅ | ✅ | ✅ | Fixed this cycle — order updates, payment proof, return/refund proof now accept documents in the app too |

## Dashboard, accounts, settings

| Feature | Web | App | Status | Notes |
|---|---|---|---|---|
| Dashboard summary counters (returns, refunds, claims pending) | ✅ | ✅ | ✅ | |
| Shop profile, payment accounts management | ✅ | ✅ | ✅ | |

## Known remaining differences (not gaps — deliberate platform conventions)

- **Pagination style** — web: paged "load more"; app: infinite scroll.
- **Export mechanism** — web: browser print/CSV download; app: on-device PDF/CSV generation + native share sheet.

Confirm these are still the only differences before relying on this doc — re-check
by diffing `apps/client/app/seller` route list against `apps/seller_app/lib/features`
screen list, since either side may have grown new features since the date above.
