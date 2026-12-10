import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_client.dart';
import 'wishlist_models.dart';

final wishlistApiProvider = Provider<WishlistApi>((ref) => WishlistApi(ref.read(apiClientProvider)));

class WishlistPage {
  WishlistPage({required this.results, required this.nextCursor});
  final List<WishlistItem> results;
  final int? nextCursor;
}

/// What the wishlist screen can narrow the list by. [inStock]: null = everything, true = can buy now, false = not available.
class WishlistFilter {
  const WishlistFilter({this.search, this.inStock, this.minPrice, this.maxPrice, this.sellerId});
  final String? search;
  final bool? inStock;
  final num? minPrice, maxPrice;
  final int? sellerId;

  /// How many filters from the sheet are on (the sheet's button shows it).
  int get count => [inStock, minPrice ?? maxPrice, sellerId].where((v) => v != null).length;
  bool get any => count > 0 || (search?.isNotEmpty ?? false);

  Map<String, dynamic> toQuery() => {
        if (search != null && search!.isNotEmpty) 'search': search,
        if (inStock != null) 'inStock': inStock,
        if (minPrice != null) 'minPrice': minPrice,
        if (maxPrice != null) 'maxPrice': maxPrice,
        if (sellerId != null) 'sellerId': sellerId,
      };

  WishlistFilter copyWith({String? search}) => WishlistFilter(search: search, inStock: inStock, minPrice: minPrice, maxPrice: maxPrice, sellerId: sellerId);
}

/// Every server path this feature uses, in one place (rule 6 in root `rules.md`).
class WishlistApi {
  WishlistApi(this._client);
  final ApiClient _client;

  Future<WishlistPage> list({int? cursor, WishlistFilter filter = const WishlistFilter()}) async {
    final json = await _client.get<Map<String, dynamic>>('/wishlist', query: {'cursor': ?cursor, ...filter.toQuery()});
    return WishlistPage(
      results: (json['results'] as List).cast<Map<String, dynamic>>().map(WishlistItem.fromJson).toList(),
      nextCursor: json['nextCursor'] as int?,
    );
  }

  Future<Set<int>> ids() async {
    final json = await _client.get<Map<String, dynamic>>('/wishlist/ids');
    return (json['productIds'] as List).cast<int>().toSet();
  }

  Future<void> add(int productId) => _client.post<Object?>('/wishlist/$productId');
  Future<void> remove(int productId) => _client.delete<Object?>('/wishlist/$productId');
}
