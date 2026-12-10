import '../../../core/config/app_config.dart';

String? _media(String? url) => url == null ? null : AppConfig.mediaUrl(url);

class WishlistPriceChange {
  WishlistPriceChange({required this.direction, required this.amount});
  final String direction; // 'dropped' | 'rose' | 'same'
  final num amount;

  factory WishlistPriceChange.fromJson(Map<String, dynamic> json) => WishlistPriceChange(direction: json['direction'] as String, amount: json['amount'] as num);
}

class WishlistItem {
  WishlistItem({
    required this.id,
    required this.productId,
    required this.name,
    required this.slug,
    required this.thumbnailUrl,
    required this.sellerId,
    required this.sellerName,
    required this.price,
    required this.stock,
    required this.availability,
    required this.priceWhenSaved,
    required this.priceChange,
  });
  final int id;
  final int productId;
  final String? name;
  final String? slug;
  final String? thumbnailUrl;
  final int? sellerId;
  final String? sellerName;
  final num? price;
  final int stock;
  final String availability;
  final num priceWhenSaved;
  final WishlistPriceChange priceChange;

  bool get isAvailable => availability == 'available';

  factory WishlistItem.fromJson(Map<String, dynamic> json) {
    final seller = json['seller'] as Map<String, dynamic>?;
    return WishlistItem(
      id: json['id'] as int,
      productId: json['productId'] as int,
      name: json['name'] as String?,
      slug: json['slug'] as String?,
      thumbnailUrl: _media(json['thumbnailUrl'] as String?),
      sellerId: (seller?['id'] as num?)?.toInt(),
      sellerName: seller?['name'] as String?,
      price: json['price'] as num?,
      stock: (json['stock'] as num?)?.toInt() ?? 0,
      availability: json['availability'] as String,
      priceWhenSaved: json['priceWhenSaved'] as num,
      priceChange: WishlistPriceChange.fromJson(json['priceChange'] as Map<String, dynamic>),
    );
  }
}
