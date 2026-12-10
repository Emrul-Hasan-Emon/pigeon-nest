import 'package:dio/dio.dart';

import '../../core/config/app_config.dart';

/// The server's file-upload size rules (`file-validation.constant.ts`), fetched once and
/// reused for the app's whole lifetime, so a picker can reject an oversize file before any
/// upload is attempted — and say so with the same wording the web app uses.
class UploadLimits {
  UploadLimits._();

  /// Matches the server's own defaults, for use before the first fetch resolves or if it fails.
  static const Map<String, int> _fallbackLimits = {
    'image': 5 * 1024 * 1024,
    'video': 50 * 1024 * 1024,
    'document': 10 * 1024 * 1024,
  };

  static Map<String, int> _limits = Map.of(_fallbackLimits);
  static Map<String, int> _overrides = {};
  static bool _loaded = false;
  static Future<void>? _loading;

  /// Fetches `GET {apiBaseUrl}/config/upload-limits` once; keeps the defaults above on failure or timeout.
  /// Safe to call many times — later calls reuse the same request, or return at once once it has settled.
  static Future<void> ensureLoaded() {
    if (_loaded) return Future.value();
    return _loading ??= _fetch();
  }

  static Future<void> _fetch() async {
    try {
      final dio = Dio(BaseOptions(connectTimeout: const Duration(seconds: 5), receiveTimeout: const Duration(seconds: 5)));
      final res = await dio.get<Map<String, dynamic>>('${AppConfig.apiBaseUrl}/config/upload-limits');
      final data = res.data;
      final limits = data?['limits'] as Map<String, dynamic>?;
      final overrides = data?['overrides'] as Map<String, dynamic>?;
      if (limits != null) _limits = limits.map((k, v) => MapEntry(k, (v as num).toInt()));
      if (overrides != null) _overrides = overrides.map((k, v) => MapEntry(k, (v as num).toInt()));
    } catch (_) {
      // Keep the fallback defaults.
    } finally {
      _loaded = true;
      _loading = null;
    }
  }

  /// The default limit, in bytes, for a kind of file (`image`, `video`, `document`).
  static int limitFor(String kind) => _limits[kind] ?? _fallbackLimits[kind] ?? _fallbackLimits['image']!;

  /// A named per-field exception (e.g. `paymentGatewayIcon`), if one applies here instead of [limitFor].
  static int? override(String key) => _overrides[key];

  static String formatMb(int bytes) => '${(bytes / (1024 * 1024)).round()} MB';

  /// 1 decimal place — for an actual file's size, which is rarely a round number.
  static String formatFileSize(int bytes) => '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';

  /// The one message every oversize-file rejection should show: what you picked, and the limit.
  static String oversizeMessage(String fileName, int actualBytes, int maxBytes) =>
      '"$fileName" is ${formatFileSize(actualBytes)} — the limit here is ${formatMb(maxBytes)}.';
}
