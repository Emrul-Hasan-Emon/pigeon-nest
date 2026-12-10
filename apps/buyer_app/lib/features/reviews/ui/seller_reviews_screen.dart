import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/format/date_format.dart';
import '../../../shared/paging/cursor_list_controller.dart';
import '../../../shared/widgets/cursor_list.dart';
import '../data/review_api.dart';
import '../data/review_models.dart';

final _sellerSummaryProvider = FutureProvider.autoDispose.family<RatingSummary, int>((ref, id) => ref.read(reviewApiProvider).sellerSummary(id));

/// What buyers say about a shop: the average, a star breakdown (tap a row to filter), then reviews of any of its products.
class SellerReviewsScreen extends ConsumerStatefulWidget {
  const SellerReviewsScreen({super.key, required this.sellerId});
  final int sellerId;

  @override
  ConsumerState<SellerReviewsScreen> createState() => _SellerReviewsScreenState();
}

class _SellerReviewsScreenState extends ConsumerState<SellerReviewsScreen> {
  int? _rating;

  Future<CursorResult<SellerReview>> _fetch(String? cursor) async {
    final page = await ref.read(reviewApiProvider).sellerList(widget.sellerId, rating: _rating, cursor: cursor == null ? null : int.parse(cursor));
    return CursorResult(items: page.results, nextCursor: page.nextCursor?.toString());
  }

  @override
  Widget build(BuildContext context) {
    final summary = ref.watch(_sellerSummaryProvider(widget.sellerId)).asData?.value;
    return Scaffold(
      appBar: AppBar(title: const Text('Seller reviews')),
      body: CursorList<SellerReview>(
        fetch: _fetch,
        reloadKey: _rating,
        emptyText: _rating == null ? 'No reviews yet. Reviews come from people who bought from this seller.' : 'No $_rating-star reviews.',
        emptyIcon: Icons.star_border,
        header: summary == null || summary.ratingCount == 0 ? null : _Summary(summary: summary, selected: _rating, onPick: (r) => setState(() => _rating = _rating == r ? null : r)),
        itemBuilder: (context, r) => _Row(review: r),
      ),
    );
  }
}

class _Summary extends StatelessWidget {
  const _Summary({required this.summary, required this.selected, required this.onPick});
  final RatingSummary summary;
  final int? selected;
  final ValueChanged<int> onPick;

  @override
  Widget build(BuildContext context) {
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Row(children: [
        Text(summary.ratingAverage.toStringAsFixed(1), style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(width: AppSpacing.s),
        const Icon(Icons.star, color: AppTheme.brass),
        const SizedBox(width: AppSpacing.s),
        Text('${summary.ratingCount} review${summary.ratingCount == 1 ? '' : 's'}', style: const TextStyle(color: AppTheme.slate)),
      ]),
      const SizedBox(height: AppSpacing.s),
      for (final star in [5, 4, 3, 2, 1])
        InkWell(
          onTap: () => onPick(star),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(children: [
              SizedBox(width: 44, child: Text('$star star', style: TextStyle(fontWeight: selected == star ? FontWeight.w700 : FontWeight.w400))),
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(99),
                  child: LinearProgressIndicator(value: summary.ratingCount == 0 ? 0 : (summary.breakdown['$star'] ?? 0) / summary.ratingCount, minHeight: 8, color: selected == star ? AppTheme.teal : AppTheme.brass, backgroundColor: AppTheme.dove),
                ),
              ),
              SizedBox(width: 36, child: Text('${summary.breakdown['$star'] ?? 0}', textAlign: TextAlign.right, style: const TextStyle(color: AppTheme.slate))),
            ]),
          ),
        ),
      if (selected != null) Align(alignment: Alignment.centerLeft, child: TextButton(onPressed: () => onPick(selected!), child: Text('$selected star ✕'))),
      const Divider(),
    ]);
  }
}

class _Row extends StatelessWidget {
  const _Row({required this.review});
  final SellerReview review;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.s),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          ...List.generate(5, (i) => Icon(i < review.rating ? Icons.star : Icons.star_border, size: 14, color: AppTheme.brass)),
          if (review.title != null) ...[const SizedBox(width: AppSpacing.s), Expanded(child: Text(review.title!, style: const TextStyle(fontWeight: FontWeight.w600)))],
        ]),
        const SizedBox(height: 2),
        Text('${review.reviewerName} · Verified purchase · ${formatDate(review.createdAt)}', style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
        if (review.comment != null) Padding(padding: const EdgeInsets.only(top: AppSpacing.s), child: Text(review.comment!)),
        if (review.images.isNotEmpty)
          Padding(
            padding: const EdgeInsets.only(top: AppSpacing.s),
            child: Wrap(spacing: AppSpacing.s, runSpacing: AppSpacing.s, children: [
              for (final img in review.images)
                GestureDetector(
                  onTap: () => showDialog<void>(context: context, builder: (_) => Dialog(child: InteractiveViewer(child: Image.network(img.url)))),
                  child: ClipRRect(borderRadius: BorderRadius.circular(8), child: Image.network(img.url, width: 72, height: 72, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox(width: 72, height: 72))),
                ),
            ]),
          ),
        GestureDetector(
          onTap: () => context.push('/products/${review.productId}'),
          child: Padding(padding: const EdgeInsets.only(top: AppSpacing.s), child: Text('About ${review.productName}', style: const TextStyle(color: AppTheme.teal, fontWeight: FontWeight.w600, fontSize: 13))),
        ),
      ]),
    );
  }
}
