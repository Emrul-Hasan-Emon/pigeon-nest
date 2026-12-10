import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../data/wishlist_api.dart';

/// The wishlist's filters: availability, seller and price. Answers with the new filter (search is kept).
class WishlistFilterSheet extends StatefulWidget {
  const WishlistFilterSheet({super.key, required this.current, required this.sellers});
  final WishlistFilter current;

  /// The sellers whose birds are on the wishlist (id and name).
  final Map<int, String> sellers;

  @override
  State<WishlistFilterSheet> createState() => _WishlistFilterSheetState();
}

class _WishlistFilterSheetState extends State<WishlistFilterSheet> {
  bool? _inStock;
  int? _sellerId;
  late final TextEditingController _min;
  late final TextEditingController _max;
  String? _error;

  @override
  void initState() {
    super.initState();
    _inStock = widget.current.inStock;
    _sellerId = widget.current.sellerId;
    _min = TextEditingController(text: widget.current.minPrice?.toString() ?? '');
    _max = TextEditingController(text: widget.current.maxPrice?.toString() ?? '');
  }

  @override
  void dispose() {
    _min.dispose();
    _max.dispose();
    super.dispose();
  }

  num? _price(String v) => v.trim().isEmpty ? null : num.tryParse(v.trim());

  void _apply() {
    final lo = _price(_min.text);
    final hi = _price(_max.text);
    if ((_min.text.trim().isNotEmpty && lo == null) || (_max.text.trim().isNotEmpty && hi == null) || (lo != null && lo < 0) || (hi != null && hi < 0)) {
      return setState(() => _error = 'Enter prices as plain numbers.');
    }
    if (lo != null && hi != null && lo > hi) return setState(() => _error = 'The minimum is higher than the maximum.');
    Navigator.pop(context, WishlistFilter(search: widget.current.search, inStock: _inStock, minPrice: lo, maxPrice: hi, sellerId: _sellerId));
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(AppSpacing.m, 0, AppSpacing.m, AppSpacing.l + MediaQuery.of(context).viewInsets.bottom),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Availability', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: AppSpacing.s),
        Wrap(spacing: AppSpacing.s, children: [
          ChoiceChip(label: const Text('Everything'), selected: _inStock == null, onSelected: (_) => setState(() => _inStock = null)),
          ChoiceChip(label: const Text('Can buy now'), selected: _inStock == true, onSelected: (_) => setState(() => _inStock = true)),
          ChoiceChip(label: const Text('Not available'), selected: _inStock == false, onSelected: (_) => setState(() => _inStock = false)),
        ]),
        if (widget.sellers.isNotEmpty) ...[
          const SizedBox(height: AppSpacing.m),
          Text('Seller', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: AppSpacing.s),
          Wrap(spacing: AppSpacing.s, children: [
            for (final e in widget.sellers.entries) ChoiceChip(label: Text(e.value), selected: _sellerId == e.key, onSelected: (sel) => setState(() => _sellerId = sel ? e.key : null)),
          ]),
        ],
        const SizedBox(height: AppSpacing.m),
        Text('Price', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: AppSpacing.s),
        Row(children: [
          Expanded(child: TextField(controller: _min, keyboardType: const TextInputType.numberWithOptions(decimal: true), decoration: const InputDecoration(labelText: 'Min \$'))),
          const Padding(padding: EdgeInsets.symmetric(horizontal: AppSpacing.s), child: Text('–')),
          Expanded(child: TextField(controller: _max, keyboardType: const TextInputType.numberWithOptions(decimal: true), decoration: const InputDecoration(labelText: 'Max \$'))),
        ]),
        if (_error != null) Padding(padding: const EdgeInsets.only(top: AppSpacing.s), child: Text(_error!, style: const TextStyle(color: AppTheme.danger))),
        const SizedBox(height: AppSpacing.l),
        Row(children: [
          Expanded(child: OutlinedButton(onPressed: () => Navigator.pop(context, WishlistFilter(search: widget.current.search)), child: const Text('Clear'))),
          const SizedBox(width: AppSpacing.m),
          Expanded(child: FilledButton(onPressed: _apply, child: const Text('Apply'))),
        ]),
      ]),
    );
  }
}
