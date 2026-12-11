import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/format/money.dart';
import '../../../shared/widgets/error_view.dart';
import '../../../shared/widgets/loading_view.dart';
import '../../../shared/widgets/open_web.dart';
import '../../cart/data/cart_models.dart';
import '../../cart/state/carts_controller.dart';
import '../../catalog/data/storefront_api.dart';
import '../../catalog/data/storefront_models.dart';
import '../../catalog/ui/product_list_screen.dart';

final sellerDetailProvider = FutureProvider.family<SellerDetails, int>((ref, id) => ref.read(storefrontApiProvider).seller(id));

class SellerDetailScreen extends ConsumerWidget {
  const SellerDetailScreen({super.key, required this.id});
  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(sellerDetailProvider(id));
    return Scaffold(
      appBar: AppBar(
        title: Text(async.asData?.value.name ?? 'Seller'),
        actions: [
          if (async.asData?.value != null)
            IconButton(
              tooltip: 'Share',
              icon: const Icon(Icons.share_outlined),
              onPressed: () => shareWeb('/sellers/$id', text: 'See ${async.asData!.value.name}\'s pigeons on The Pigeon Market'),
            ),
        ],
      ),
      body: async.when(
        loading: () => const LoadingView(),
        error: (e, _) => ErrorView(message: 'Could not load this seller.', onRetry: () => ref.invalidate(sellerDetailProvider(id))),
        data: (seller) => ProductListScreen(
          query: ProductQuery(sellerId: seller.id),
          emptyText: 'This seller has no birds listed yet.',
          header: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _Header(seller: seller),
              _SellerCartPanel(sellerId: seller.id, sellerName: seller.name),
            ],
          ),
        ),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.seller});
  final SellerDetails seller;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.m),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CircleAvatar(
            radius: 32,
            backgroundImage: seller.avatarUrl != null ? NetworkImage(seller.avatarUrl!) : null,
            child: seller.avatarUrl == null ? Text(seller.name[0].toUpperCase(), style: const TextStyle(fontSize: 24)) : null,
          ),
          const SizedBox(width: AppSpacing.m),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(seller.name, style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 2),
                Row(
                  children: [
                    const Icon(Icons.star, size: 16, color: AppTheme.brass),
                    const SizedBox(width: 2),
                    Text('${seller.ratingAverage.toStringAsFixed(1)} (${seller.ratingCount})  ·  ${seller.productCount} birds', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
                  ],
                ),
                if (seller.ratingCount > 0)
                  Padding(
                    padding: const EdgeInsets.only(top: AppSpacing.xs),
                    child: TextButton.icon(onPressed: () => context.push('/sellers/${seller.id}/reviews'), icon: const Icon(Icons.rate_review_outlined, size: 18), label: const Text('Read reviews')),
                  ),
                if (seller.description != null) ...[
                  const SizedBox(height: AppSpacing.s),
                  Text(seller.description!),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Shown only when the buyer already has items from this seller in cart:
/// a quick "your cart with {seller}" summary with a link to the Cart tab.
class _SellerCartPanel extends ConsumerWidget {
  const _SellerCartPanel({required this.sellerId, required this.sellerName});
  final int sellerId;
  final String sellerName;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final carts = ref.watch(cartsProvider).asData?.value ?? const <Cart>[];
    Cart? cart;
    for (final c in carts) {
      if (c.sellerId == sellerId) {
        cart = c;
        break;
      }
    }
    if (cart == null || cart.lines.isEmpty) return const SizedBox.shrink();
    final itemCount = cart.totals.itemCount;
    return Padding(
      padding: const EdgeInsets.fromLTRB(AppSpacing.m, 0, AppSpacing.m, AppSpacing.m),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.m),
          child: Row(
            children: [
              const Icon(Icons.shopping_bag_outlined, color: AppTheme.teal),
              const SizedBox(width: AppSpacing.s),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Your cart with $sellerName', style: const TextStyle(fontWeight: FontWeight.w600)),
                    Text(
                      '$itemCount ${itemCount == 1 ? 'item' : 'items'} · ${formatUsd(cart.totals.payableTotal)}',
                      style: const TextStyle(color: AppTheme.slate, fontSize: 12),
                    ),
                  ],
                ),
              ),
              TextButton(onPressed: () => context.go('/?tab=2'), child: const Text('View cart')),
            ],
          ),
        ),
      ),
    );
  }
}
